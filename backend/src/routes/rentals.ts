import { Router, Response } from "express";
import { prisma } from "../lib/db";
import { AuthRequest } from "../middleware/auth";

const router = Router();

async function generateOrderNumber(): Promise<string> {
  const now = new Date();
  const y = now.getFullYear().toString();
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const d = now.getDate().toString().padStart(2, "0");
  const prefix = `RN-${y}${m}${d}-`;
  const count = await prisma.rentalOrder.count({
    where: { orderNumber: { startsWith: prefix } },
  });
  return `${prefix}${(count + 1).toString().padStart(3, "0")}`;
}

router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const status = req.query.status as string | undefined;
    const q = req.query.q as string | undefined;
    const where: any = {};
    if (status) where.status = status;
    if (q) {
      where.OR = [
        { orderNumber: { contains: q } },
        { customer: { name: { contains: q } } },
      ];
    }
    const rentals = await prisma.rentalOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        customer: true,
        items: { include: { item: true } },
        payments: true,
        return: true,
        _count: { select: { items: true, payments: true } },
      },
    });
    res.json(rentals.map(r => ({ ...r, paidAmount: r.payments.reduce((sum, p) => sum + p.amount, 0) })));
  } catch (error) {
    console.error("Get rentals error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const rental = await prisma.rentalOrder.findUnique({
      where: { id: req.params.id as string },
      include: {
        customer: true,
        user: { select: { id: true, name: true, email: true } },
        items: { include: { item: { include: { category: true } } } },
        payments: { orderBy: { paidAt: "desc" } },
        return: true,
      },
    });
    if (!rental) {
      res.status(404).json({ error: "Rental not found" });
      return;
    }
    res.json({ ...rental, paidAmount: rental.payments.reduce((sum, p) => sum + p.amount, 0) });
  } catch (error) {
    console.error("Get rental error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { customerId, startDate, endDate, discount, downPayment, notes, items } = req.body;
    if (!customerId || !startDate || !endDate || !items || !items.length) {
      res.status(400).json({ error: "customerId, startDate, endDate, and items are required" });
      return;
    }

    const orderNumber = await generateOrderNumber();
    const days = Math.max(1, Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)));
    let totalAmount = 0;
    const rentalItems = items.map((i: any) => {
      const subtotal = Number(i.dailyRate) * Number(i.quantity) * days;
      totalAmount += subtotal;
      return {
        itemId: i.itemId,
        dailyRate: Number(i.dailyRate),
        quantity: Number(i.quantity) || 1,
        subtotal,
      };
    });
    totalAmount -= Number(discount) || 0;

    const rental = await prisma.$transaction(async (tx) => {
      const order = await tx.rentalOrder.create({
        data: {
          orderNumber,
          customerId,
          userId: req.user!.userId,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          totalAmount,
          discount: Number(discount) || 0,
          downPayment: Number(downPayment) || 0,
          status: "ACTIVE",
          notes,
          items: { create: rentalItems },
        },
        include: { customer: true, items: { include: { item: true } } },
      });

      for (const ri of rentalItems) {
        await tx.item.update({
          where: { id: ri.itemId },
          data: { status: "RENTED" },
        });
      }

      let paidAmount = 0;
      if (Number(downPayment) > 0) {
        await tx.payment.create({
          data: {
            rentalOrderId: order.id,
            amount: Number(downPayment),
            method: "CASH",
            type: "DOWN_PAYMENT",
            notes: "Uang muka sewa",
          },
        });
        paidAmount = Number(downPayment);
      }

      return { ...order, paidAmount };
    });

    res.status(201).json(rental);
  } catch (error) {
    console.error("Create rental error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/cancel", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const rental = await prisma.rentalOrder.findUnique({
      where: { id: req.params.id as string },
      include: { items: true },
    });
    if (!rental) {
      res.status(404).json({ error: "Rental not found" });
      return;
    }
    if (rental.status !== "ACTIVE") {
      res.status(400).json({ error: "Only ACTIVE rentals can be cancelled" });
      return;
    }

    await prisma.$transaction(async (tx) => {
      await tx.rentalOrder.update({
        where: { id: req.params.id as string },
        data: { status: "CANCELLED" },
      });
      for (const ri of rental.items) {
        await tx.item.update({
          where: { id: ri.itemId },
          data: { status: "AVAILABLE" },
        });
      }
    });

    res.json({ message: "Rental cancelled" });
  } catch (error) {
    console.error("Cancel rental error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/complete", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const rental = await prisma.rentalOrder.findUnique({
      where: { id: req.params.id as string },
      include: { items: true, return: true },
    });
    if (!rental) {
      res.status(404).json({ error: "Rental not found" });
      return;
    }
    if (rental.status !== "ACTIVE") {
      res.status(400).json({ error: "Only ACTIVE rentals can be completed" });
      return;
    }
    if (rental.return) {
      res.status(400).json({ error: "Return already exists for this rental" });
      return;
    }

    const actualReturnDate = new Date();
    const msPerDay = 1000 * 60 * 60 * 24;
    const lateDays = Math.max(0, Math.floor((actualReturnDate.getTime() - rental.endDate.getTime()) / msPerDay));
    const dailyRateSum = rental.items.reduce((sum, ri) => sum + ri.dailyRate * ri.quantity, 0);
    const lateFee = lateDays * dailyRateSum;

    await prisma.$transaction(async (tx) => {
      await tx.rentalOrder.update({
        where: { id: req.params.id as string },
        data: { status: "COMPLETED" },
      });
      await tx.return.create({
        data: {
          rentalOrderId: rental.id,
          actualReturnDate,
          lateDays,
          lateFee,
          damageFee: 0,
          condition: "GOOD",
        },
      });
      for (const ri of rental.items) {
        await tx.item.update({
          where: { id: ri.itemId },
          data: { status: "AVAILABLE" },
        });
      }
    });

    res.json({ message: "Rental completed", lateDays, lateFee });
  } catch (error) {
    console.error("Complete rental error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
