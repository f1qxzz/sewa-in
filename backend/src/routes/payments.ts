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
    const payments = await prisma.payment.findMany({
      where,
      orderBy: { paidAt: "desc" },
      include: { rentalOrder: { include: { customer: true } } },
    });
    res.json(payments);
  } catch (error) {
    console.error("Get payments error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { rentalOrderId, amount, method, type, reference, notes } = req.body;
    if (!rentalOrderId || amount === undefined) {
      res.status(400).json({ error: "rentalOrderId and amount are required" });
      return;
    }
    const rental = await prisma.rentalOrder.findUnique({ where: { id: rentalOrderId } });
    if (!rental) {
      res.status(404).json({ error: "Rental not found" });
      return;
    }
    if (rental.status !== "ACTIVE") {
      res.status(400).json({ error: "Can only add payments to ACTIVE rentals" });
      return;
    }
    const payment = await prisma.payment.create({
      data: {
        rentalOrderId,
        amount: Number(amount),
        method: method || "CASH",
        type: type || "RENTAL_PAYMENT",
        reference,
        notes,
      },
      include: { rentalOrder: { include: { customer: true } } },
    });
    res.status(201).json(payment);
  } catch (error) {
    console.error("Create payment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.payment.delete({ where: { id: req.params.id as string } });
    res.json({ message: "Payment deleted" });
  } catch (error) {
    console.error("Delete payment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
