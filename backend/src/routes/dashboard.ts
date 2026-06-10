import { Router, Response } from "express";
import { prisma } from "../lib/db";
import { AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/stats", async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [
      totalItems,
      availableItems,
      rentedItems,
      maintenanceItems,
      totalCustomers,
      activeRentals,
      totalRentals,
      revenue,
      revenueThisMonth,
    ] = await Promise.all([
      prisma.item.count(),
      prisma.item.count({ where: { status: "AVAILABLE" } }),
      prisma.item.count({ where: { status: "RENTED" } }),
      prisma.item.count({ where: { status: "MAINTENANCE" } }),
      prisma.customer.count(),
      prisma.rentalOrder.count({ where: { status: "ACTIVE" } }),
      prisma.rentalOrder.count(),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: { rentalOrder: { status: { not: "CANCELLED" } } },
      }),
      prisma.payment.aggregate({
        _sum: { amount: true },
        where: {
          paidAt: { gte: new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)) },
          rentalOrder: { status: { not: "CANCELLED" } },
        },
      }),
    ]);

    res.json({
      totalItems,
      availableItems,
      rentedItems,
      maintenanceItems,
      totalCustomers,
      activeRentals,
      totalRentals,
      totalRevenue: revenue._sum.amount || 0,
      revenueThisMonth: revenueThisMonth._sum.amount || 0,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/revenue", async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const payments = await prisma.payment.findMany({
      select: { amount: true, paidAt: true },
      where: { rentalOrder: { status: { not: "CANCELLED" } } },
      orderBy: { paidAt: "asc" },
    });

    const monthly: Record<string, number> = {};
    for (const p of payments) {
      const key = `${p.paidAt.getFullYear()}-${(p.paidAt.getMonth() + 1).toString().padStart(2, "0")}`;
      monthly[key] = (monthly[key] || 0) + p.amount;
    }

    const revenueByMonth = Object.entries(monthly).map(([month, revenue]) => ({ month, revenue }));
    res.json(revenueByMonth);
  } catch (error) {
    console.error("Dashboard revenue error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/popular-items", async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const items = await prisma.item.findMany({
      include: { _count: { select: { rentalItems: true } } },
      orderBy: { rentalItems: { _count: "desc" } },
      take: 10,
    });
    res.json(items.map((i) => ({ id: i.id, name: i.name, brand: i.brand, totalRented: i._count.rentalItems })));
  } catch (error) {
    console.error("Dashboard popular items error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
