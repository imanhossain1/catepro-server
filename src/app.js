
import express from "express";
import cors from "cors";

import { databaseMiddleware } from "./middleware/databaseMiddleware.js";

// সব Routes Import
import packageRoutes from "./module/package/routes.js";
import bookingRoutes from "./module/booking/routes.js";
import userRoutes from "./module/user/routes.js";
import managerPackageRoutes from "./module/manager/package/routes.js";
import adminBookingRoutes from "./module/adminBooking/routes.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json());

// Database Middleware
app.use(databaseMiddleware);

// Routes
app.use("/api/packages", packageRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/users", userRoutes);
app.use("/api/manager/packages", managerPackageRoutes);
app.use("/api/admin/bookings", adminBookingRoutes);

// Test Route
app.get("/", (req, res) => {
  res.send("CaterPro Server is Running");
});

// Express App Export
export default app;
