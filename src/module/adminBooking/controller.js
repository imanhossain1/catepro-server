
import { ObjectId } from "mongodb";
import { getBookingsCollection } from "./model.js";

// 1. সব Booking দেখা এবং Search / Filter
export const getAllBookings = async (req, res) => {
  try {
    const bookingsCollection = getBookingsCollection();

    const {
      search = "",
      managerId = "",
      eventDate = "",
      paymentStatus = "",
      bookingStatus = "",
    } = req.query;

    // Search এবং filter query
    const query = {};

    // Customer name দিয়ে search
    if (search.trim()) {
      query.customerName = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    // Manager filter
    if (managerId) {
      query.managerId = managerId;
    }

    // Event date filter
    if (eventDate) {
      query.eventDate = eventDate;
    }

    // Payment status filter
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }

    // Booking status filter
    if (bookingStatus) {
      query.status = bookingStatus;
    }

    const bookings = await bookingsCollection
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      success: true,
      message: "All bookings fetched successfully",
      data: bookings,
      total: bookings.length,
    });
  } catch (error) {
    console.error("Get All Bookings Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get bookings",
    });
  }
};

// 2. একটি Booking-এর সম্পূর্ণ Details
export const getAdminBookingDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await getBookingsCollection().findOne({
      _id: new ObjectId(id),
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    console.error("Booking Details Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get booking details",
    });
  }
};

// 3. Booking Status Update
export const updateAdminBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "requested",
      "confirmed",
      "preparation",
      "in-progress",
      "completed",
      "cancelled",
      "rejected",
    ];

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const result = await getBookingsCollection().updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status,
          updatedAt: new Date(),
          adminUpdatedBy: req.user?.id || req.user?._id || "admin",
        },
      }
    );

    if (!result.matchedCount) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
    });
  } catch (error) {
    console.error("Update Booking Status Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update booking status",
    });
  }
};

// 4. Report Issue সমাধান করা
export const resolveBookingIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolutionNote = "" } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const result = await getBookingsCollection().updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          issueStatus: "resolved",
          resolutionNote,
          issueResolvedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (!result.matchedCount) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking issue resolved successfully",
    });
  } catch (error) {
    console.error("Resolve Issue Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to resolve booking issue",
    });
  }
};

// 5. Fraudulent / Inappropriate Booking Flag করা
export const updateBookingFlag = async (req, res) => {
  try {
    const { id } = req.params;
    const { flagged, reason = "" } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (typeof flagged !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Flagged must be true or false",
      });
    }

    const result = await getBookingsCollection().updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          isFlagged: flagged,
          flagReason: flagged ? reason : "",
          flaggedAt: flagged ? new Date() : null,
          updatedAt: new Date(),
        },
      }
    );

    if (!result.matchedCount) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    res.status(200).json({
      success: true,
      message: flagged
        ? "Booking flagged successfully"
        : "Booking flag removed successfully",
    });
  } catch (error) {
    console.error("Booking Flag Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update booking flag",
    });
  }
};