
import express from "express";

import {
  createBooking,
  getMyBookings,
  getBookingById,
  getAllBookings,
  updateBookingStatus,
  cancelBooking,
} from "./controller.js";

import { verifyToken } from "../../middleware/verifyToken.js";
import { verifyRole } from "../../middleware/verifyRole.js";

const router = express.Router();

// Customer: Create Booking
router.post(
  "/",
  verifyToken,
  verifyRole("customer"),
  createBooking
);

// Customer: নিজের Bookings দেখা
router.get(
  "/my",
  verifyToken,
  verifyRole("customer"),
  getMyBookings
);

// Admin ও Manager: সব Bookings দেখা
router.get(
  "/",
  verifyToken,
  verifyRole("admin", "manager"),
  getAllBookings
);

// Manager/Admin: Booking status update
router.patch(
  "/:id/status",
  verifyToken,
  verifyRole("admin", "manager"),
  updateBookingStatus
);

// Customer: নিজের Pending Booking Cancel
router.patch(
  "/:id/cancel",
  verifyToken,
  verifyRole("customer"),
  cancelBooking
);

// Booking Details
router.get(
  "/:id",
  verifyToken,
  verifyRole("customer", "manager", "admin"),
  getBookingById
);

export default router;
