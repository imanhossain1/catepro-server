
import express from "express";
import cors from "cors";

import { databaseMiddleware } from "./middleware/databaseMiddleware.js";

import packageRoutes from "./module/package/routes.js";
import bookingRoutes from "./module/booking/routes.js";
import userRoutes from "./module/user/routes.js";

// Admin Booking Routes
import adminBookingRoutes from "./module/adminBooking/routes.js";
// Admin Package Routes
import adminPackageRoutes from "./module/admin/routes.js";

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
}));

app.use(express.json());

// Server test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to CaterPro API",
  });
});

// Database middleware
app.use(databaseMiddleware);

// Package routes
app.use("/api/packages", packageRoutes);

// Booking routes
app.use("/api/bookings", bookingRoutes);

// User routes
app.use("/api/users", userRoutes);

// Admin Booking routes
app.use("/api/admin/bookings", adminBookingRoutes);
  
// Admin Package routes
app.use("/api/admin/packages", adminPackageRoutes);

export default app;
