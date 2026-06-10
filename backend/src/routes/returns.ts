import { Router, Response } from "express";
import { prisma } from "../lib/db";
import { AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const q = req.query.q as string | undefined;
    const where: any = {};
    if (q) {
      where.rentalOrder = {
        OR: [
          { orderNumber: { contains: q } },
          { customer: { name: { contains: q } } },
        ],
      };
    }
    const returns = await prisma.return.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        rentalOrder: {
          include: {
            customer: true,
            items: { include: { item: true } },
          },
        },
      },
    });
    res.json(returns);
  } catch (error) {
    console.error("Get returns error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const ret = await prisma.return.findUnique({
      where: { id: req.params.id as string },
      include: { rentalOrder: { include: { customer: true, items: { include: { item: true } }, payments: true } } },
    });
    if (!ret) {
      res.status(404).json({ error: "Return not found" });
      return;
    }
    res.json(ret);
  } catch (error) {
    console.error("Get return error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { rentalOrderId, actualReturnDate, damageFee, damageNotes, condition } = req.body;
    if (!rentalOrderId || !actualReturnDate) {
      res.status(400).json({ error: "rentalOrderId and actualReturnDate are required" });
      return;
    }

    const rental = await prisma.rentalOrder.findUnique({
      where: { id: rentalOrderId },
      include: { items: true, return: true },
    });
    if (!rental) {
      res.status(404).json({ error: "Rental not found" });
      return;
    }
    if (rental.return) {
      res.status(400).json({ error: "Return already exists for this rental" });
      return;
    }
    if (rental.status !== "ACTIVE") {
      res.status(400).json({ error: "Only ACTIVE rentals can be returned" });
      return;
    }

    const returnDate = new Date(actualReturnDate);
    const msPerDay = 1000 * 60 * 60 * 24;
    const lateDays = Math.max(0, Math.floor((returnDate.getTime() - rental.endDate.getTime()) / msPerDay));
    const dailyRateSum = rental.items.reduce((sum, ri) => sum + ri.dailyRate * ri.quantity, 0);
    const lateFee = lateDays * dailyRateSum;

    const result = await prisma.$transaction(async (tx) => {
      const ret = await tx.return.create({
        data: {
          rentalOrderId,
          actualReturnDate: returnDate,
          lateDays,
          lateFee,
          damageFee: Number(damageFee) || 0,
          damageNotes,
          condition: condition || "GOOD",
        },
      });

      await tx.rentalOrder.update({
        where: { id: rentalOrderId },
        data: { status: "COMPLETED" },
      });

      for (const ri of rental.items) {
        await tx.item.update({
          where: { id: ri.itemId },
          data: { status: "AVAILABLE" },
        });
      }

      return ret;
    });

    res.status(201).json(result);
  } catch (error) {
    console.error("Create return error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
