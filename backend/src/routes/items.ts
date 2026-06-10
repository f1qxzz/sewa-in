import { Router, Response } from "express";
import { prisma } from "../lib/db";
import { AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const categoryId = req.query.categoryId as string | undefined;
    const status = req.query.status as string | undefined;
    const search = req.query.q as string | undefined;
    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (status) where.status = status;
    if (search) where.name = { contains: search };
    const items = await prisma.item.findMany({
      where,
      orderBy: { name: "asc" },
      include: { category: true, _count: { select: { rentalItems: true, maintenance: true } } },
    });
    res.json(items);
  } catch (error) {
    console.error("Get items error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const item = await prisma.item.findUnique({
      where: { id: req.params.id as string },
      include: { category: true, maintenance: { orderBy: { date: "desc" } } },
    });
    if (!item) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    res.json(item);
  } catch (error) {
    console.error("Get item error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, categoryId, brand, model, year, plateNumber, serialNumber, description, dailyRate, weeklyRate, monthlyRate, deposit, status } = req.body;
    if (!name || !categoryId || dailyRate === undefined) {
      res.status(400).json({ error: "Name, categoryId, and dailyRate are required" });
      return;
    }
    const item = await prisma.item.create({
      data: { name, categoryId, brand, model, year: year ? Number(year) : null, plateNumber, serialNumber, description, dailyRate: Number(dailyRate), weeklyRate: weeklyRate ? Number(weeklyRate) : null, monthlyRate: monthlyRate ? Number(monthlyRate) : null, deposit: deposit ? Number(deposit) : null, status: status || "AVAILABLE" },
      include: { category: true },
    });
    res.status(201).json(item);
  } catch (error) {
    console.error("Create item error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.item.findUnique({ where: { id: req.params.id as string } });
    if (!existing) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    if (existing.status === "RENTED") {
      res.status(400).json({ error: "Cannot edit item while it is being rented" });
      return;
    }
    const { name, categoryId, brand, model, year, plateNumber, serialNumber, description, dailyRate, weeklyRate, monthlyRate, deposit, status } = req.body;
    const item = await prisma.item.update({
      where: { id: req.params.id as string },
      data: { name, categoryId, brand, model, year: year ? Number(year) : null, plateNumber, serialNumber, description, dailyRate: dailyRate !== undefined ? Number(dailyRate) : undefined, weeklyRate: weeklyRate !== undefined ? Number(weeklyRate) : null, monthlyRate: monthlyRate !== undefined ? Number(monthlyRate) : null, deposit: deposit !== undefined ? Number(deposit) : null, status },
      include: { category: true },
    });
    res.json(item);
  } catch (error) {
    console.error("Update item error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.item.findUnique({ where: { id: req.params.id as string } });
    if (!existing) {
      res.status(404).json({ error: "Item not found" });
      return;
    }
    if (existing.status === "RENTED") {
      res.status(400).json({ error: "Cannot delete item while it is being rented" });
      return;
    }
    await prisma.item.delete({ where: { id: req.params.id as string } });
    res.json({ message: "Item deleted" });
  } catch (error) {
    console.error("Delete item error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/status", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const validStatuses = ["AVAILABLE", "RENTED", "MAINTENANCE", "RETIRED"];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: "Invalid status. Must be: " + validStatuses.join(", ") });
      return;
    }
    const item = await prisma.item.update({
      where: { id: req.params.id as string },
      data: { status },
    });
    res.json(item);
  } catch (error) {
    console.error("Update item status error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
