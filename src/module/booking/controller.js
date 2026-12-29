
import { getDB } from "../../config/db.js";
import { ObjectId } from "mongodb";

import { packageCollectionName } from "../package/model.js";

import { bookingCollectionName } from "./model.js";

const normalizeBookingStatus = (status) => {
  const normalizedStatus = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ");

  const aliases = {
    accepted: "confirmed",
    "inprogress": "in progress",
  };

  return aliases[normalizedStatus] || normalizedStatus;
};

const isValidFutureDate = (dateValue, today) => {
  if (
    typeof dateValue !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateValue)
  ) {
    return false;
  }

  const date = new Date(`${dateValue}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateValue &&
    dateValue > today
  );
};

// Create New Booking
export const createBooking = async (req, res) => {
  try {
    const db = getDB();

    const {
      packageId,
      customerName,
      eventType,
      eventDate,
      eventLocation,
      guestCount,
      contactPhone,
      specialRequirements,
    } = req.body;

    // JWT থেকে Customer Information
    const customerEmail = req.user?.email;
    const customerId = req.user?.id;

    if (!customerEmail || !customerId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized customer",
      });
    }

    // Required Fields
    if (
      !packageId ||
      !eventType ||
      !eventDate ||
      !eventLocation?.trim() ||
      !guestCount ||
      !contactPhone?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required information",
      });
    }

    if (!ObjectId.isValid(packageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    // Find Available Package
    const packageData = await db
      .collection(packageCollectionName)
      .findOne({
        _id: new ObjectId(packageId),
        status: "available",
      });

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    const guests = Number(guestCount);
    const pricePerPerson = Number(
      packageData.pricePerPerson ?? packageData.price
    );

    if (
      !Number.isInteger(guests) ||
      guests < Number(packageData.minimumGuests || 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid guest count",
      });
    }

    if (!Number.isFinite(pricePerPerson) || pricePerPerson <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid package price",
      });
    }

    // Future Event Date Validation
    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Dhaka",
    });

    if (!isValidFutureDate(eventDate, today)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future event date",
      });
    }

    // Package Menu
    const includedMenu =
      packageData.includedMenu ||
      packageData.menuItems ||
      packageData.menu ||
      [];

    // Booking Data
    const bookingData = {
      packageId: new ObjectId(packageId),
      packageName: packageData.name,

      customerId,
      customerName: customerName || req.user.name || "",
      customerEmail: customerEmail.toLowerCase(),

      eventType,
      eventDate,
      eventLocation: eventLocation.trim(),
      guestCount: guests,
      contactPhone: contactPhone.trim(),
      specialRequirements: specialRequirements || "",

      includedMenu,

      pricePerPerson,
      totalAmount: pricePerPerson * guests,

      status: "pending",
      paymentStatus: "unpaid",

      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db
      .collection(bookingCollectionName)
      .insertOne(bookingData);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: {
        _id: result.insertedId,
        ...bookingData,
      },
    });
  } catch (error) {
    console.error("Create booking error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create booking",
    });
  }
};

// Get Customer's Own Bookings
export const getMyBookings = async (req, res) => {
  try {
    const db = getDB();

    const email = req.user?.email;
    if (!email) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized customer",
      });
    }

    const bookings = await db
      .collection(bookingCollectionName)
      .find({
        customerEmail: email.toLowerCase(),
      })
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      success: true,
      message: "Bookings loaded successfully",
      data: bookings,
    });
  } catch (error) {
    console.error("Get bookings error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load bookings",
    });
  }
};

// Get Single Booking Details
export const getBookingById = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await db
      .collection(bookingCollectionName)
      .findOne({
        _id: new ObjectId(id),
      });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Customer নিজের Booking দেখতে পারবে
    if (
      req.user?.role === "customer" &&
      booking.customerEmail !== req.user.email?.toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this booking",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking details loaded successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Get booking details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load booking details",
    });
  }
};

// Get All Bookings
export const getAllBookings = async (req, res) => {
  try {
    const db = getDB();

    const bookings = await db
      .collection(bookingCollectionName)
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json({
      success: true,
      message: "All bookings loaded successfully",
      data: bookings,
    });
  } catch (error) {
    console.error("Get all bookings error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load bookings",
    });
  }
};

// Manager/Admin: Booking status update
export const updateBookingStatus = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const status = normalizeBookingStatus(req.body?.status);

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const allowedStatuses = [
      "pending",
      "confirmed",
      "preparation",
      "in progress",
      "completed",
      "rejected",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const bookingId = new ObjectId(id);
    const result = await db
      .collection(bookingCollectionName)
      .updateOne(
        { _id: bookingId },
        {
          $set: {
            status,
            updatedAt: new Date(),
          },
        }
      );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const booking = await db
      .collection(bookingCollectionName)
      .findOne({ _id: bookingId });

    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Update booking status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update booking status",
    });
  }
};

// Cancel Pending Booking
export const cancelBooking = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const result = await db
      .collection(bookingCollectionName)
      .updateOne(
        {
          _id: new ObjectId(id),
          customerEmail: req.user?.email?.toLowerCase(),
          status: "pending",
        },
        {
          $set: {
            status: "cancelled",
            updatedAt: new Date(),
          },
        }
      );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or cannot be cancelled",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to cancel booking",
    });
  }
};
