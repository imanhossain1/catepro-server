import express from "express";
import cors from "cors";

import { databaseMiddleware } from "./middleware/databaseMiddleware.js";
import packageRoutes from "./module/package/routes.js";
import bookingRoutes from "./module/booking/routes.js";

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
app.use("/api/bookings", bookingRoutes);


export default app;

