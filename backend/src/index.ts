import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth";
import customerRoutes from "./routes/customers";
import categoryRoutes from "./routes/categories";
import itemRoutes from "./routes/items";
import rentalRoutes from "./routes/rentals";
import returnRoutes from "./routes/returns";
import paymentRoutes from "./routes/payments";
import maintenanceRoutes from "./routes/maintenance";
import dashboardRoutes from "./routes/dashboard";
import { authMiddleware } from "./middleware/auth";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/customers", authMiddleware, customerRoutes);
app.use("/api/categories", authMiddleware, categoryRoutes);
app.use("/api/items", authMiddleware, itemRoutes);
app.use("/api/rentals", authMiddleware, rentalRoutes);
app.use("/api/returns", authMiddleware, returnRoutes);
app.use("/api/payments", authMiddleware, paymentRoutes);
app.use("/api/maintenance", authMiddleware, maintenanceRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
