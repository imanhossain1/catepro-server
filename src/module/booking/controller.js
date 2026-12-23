
import { getDB } from "../../config/db.js";
import { ObjectId } from "mongodb";

import { bookingCollectionName } from "./model.js";
import { packageCollectionName } from "../package/model.js";

// Create New Booking
export const createBooking = async (req, res) => {
  try {
    const db = getDB();

    const {
      packageId,
      customerName,
      customerEmail,
      eventType,
      eventDate,
      eventLocation,
      guestCount,
      contactPhone,
      specialRequirements,
    } = req.body;

    // Required field check
    if (
      !packageId ||
      !customerEmail?.trim() ||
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

    // Validate Package ID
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
    const pricePerPerson = Number(packageData.pricePerPerson);

    // Validate Guest Count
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

    // Validate Future Event Date
    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Dhaka",
    });

    const validDate =
      typeof eventDate === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(eventDate) &&
      !Number.isNaN(Date.parse(`${eventDate}T00:00:00Z`)) &&
      new Date(`${eventDate}T00:00:00Z`)
        .toISOString()
        .slice(0, 10) === eventDate;

    if (!validDate || eventDate <= today) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid future event date",
      });
    }

    // Package থেকে Menu নেওয়া
    const includedMenu =
      packageData.includedMenu ||
      packageData.menuItems ||
      packageData.menu ||
      [];

    // Booking Data
    const bookingData = {
      packageId: new ObjectId(packageId),
      packageName: packageData.name,

      customerId: null,
      customerName: customerName || "",
      customerEmail: customerEmail.trim().toLowerCase(),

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

    // Save Booking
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

// Get Customer Bookings
export const getMyBookings = async (req, res) => {
  try {
    const db = getDB();

    const email = req.query.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Customer email is required",
      });
    }

    const bookings = await db
      .collection(bookingCollectionName)
      .find({ customerEmail: email })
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
