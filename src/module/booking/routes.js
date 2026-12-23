
import express from "express";

import {
  createBooking,
  getMyBookings,
  getBookingById,
  getAllBookings,
  cancelBooking,
} from "./controller.js";

const router = express.Router();

// Create Booking
router.post("/", createBooking);

// Customer Bookings
router.get("/my", getMyBookings);

// All Bookings
router.get("/", getAllBookings);

// Cancel Pending Booking
router.patch("/:id/cancel", cancelBooking);

// Single Booking Details
router.get("/:id", getBookingById);

export default router;
