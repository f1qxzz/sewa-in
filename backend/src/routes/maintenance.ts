import { Router, Response } from "express";
import { prisma } from "../lib/db";
import { AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const q = req.query.q as string | undefined;
    const where: any = {};
    if (q) {
      where.OR = [
        { description: { contains: q } },
        { item: { name: { contains: q } } },
      ];
    }
    const records = await prisma.maintenance.findMany({
      where,
      orderBy: { date: "desc" },
      include: { item: { include: { category: true } } },
    });
    res.json(records);
  } catch (error) {
    console.error("Get maintenance error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { itemId, description, cost, date, type, notes } = req.body;
    if (!itemId || !description || cost === undefined) {
      res.status(400).json({ error: "itemId, description, and cost are required" });
      return;
    }
    const record = await prisma.maintenance.create({
      data: {
        itemId,
        description,
        cost: Number(cost),
        date: date ? new Date(date) : undefined,
        type: type || "REPAIR",
        notes,
      },
      include: { item: true },
    });
    res.status(201).json(record);
  } catch (error) {
    console.error("Create maintenance error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { description, cost, date, type, notes } = req.body;
    const record = await prisma.maintenance.update({
      where: { id: req.params.id as string },
      data: { description, cost: cost !== undefined ? Number(cost) : undefined, date: date ? new Date(date) : undefined, type, notes },
      include: { item: true },
    });
    res.json(record);
  } catch (error) {
    console.error("Update maintenance error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.maintenance.delete({ where: { id: req.params.id as string } });
    res.json({ message: "Maintenance record deleted" });
  } catch (error) {
    console.error("Delete maintenance error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
