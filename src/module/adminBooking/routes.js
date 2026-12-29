
import express from "express";

import {
  getAllBookings,
  getAdminBookingDetails,
  updateAdminBookingStatus,
  resolveBookingIssue,
  updateBookingFlag,
} from "./controller.js";

import { verifyToken } from "../../middleware/verifyToken.js";
import { verifyRole } from "../../middleware/verifyRole.js";

const router = express.Router();

// সব route শুধু Admin ব্যবহার করতে পারবে
router.use(verifyToken, verifyRole("admin"));

// সব Booking
router.get("/", getAllBookings);

// Booking Details
router.get("/:id", getAdminBookingDetails);

// Booking Status Update
router.patch("/:id/status", updateAdminBookingStatus);

// Report Issue Resolve
router.patch("/:id/resolve-issue", resolveBookingIssue);

// Fraud / Inappropriate Booking Flag
router.patch("/:id/flag", updateBookingFlag);

export default router;