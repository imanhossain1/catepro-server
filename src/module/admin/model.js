
import { getDB } from "../../../config/db.js";
import { packageCollectionName } from "../model.js";
import { ObjectId } from "mongodb";

// Admin: সব Catering Package দেখা
export const getAllPackagesForAdmin = async (req, res) => {
  try {
    const db = getDB();

    // Database থেকে সব package আনা
    const packages = await db
      .collection(packageCollectionName)
      .find({})
      .sort({ _id: -1 })
      .toArray();

    // Price field normalize করা
    const normalizedPackages = packages.map((packageData) => {
      const price = Number(
        packageData.pricePerPerson ?? packageData.price
      );

      return {
        ...packageData,
        pricePerPerson: Number.isFinite(price)
          ? price
          : packageData.pricePerPerson ?? packageData.price,
        price: Number.isFinite(price)
          ? price
          : packageData.price ?? packageData.pricePerPerson,
      };
    });

    res.status(200).json({
      success: true,
      message: "All packages fetched successfully",
      total: normalizedPackages.length,
      data: normalizedPackages,
    });
  } catch (error) {
    console.error("Admin get packages error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch all packages",
    });
  }
};

// Admin: Package-এর visibility পরিবর্তন
export const updatePackageVisibility = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const { status } = req.body;

    // Package ID সঠিক কি না যাচাই
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    // শুধু এই দুইটি status অনুমোদিত
    if (!["available", "unavailable"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package status",
      });
    }

    // Database-এ package status update
    const result = await db
      .collection(packageCollectionName)
      .updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            status,
            updatedAt: new Date(),
          },
        }
      );

    // Package না পাওয়া গেলে
    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Package visibility updated successfully",
    });
  } catch (error) {
    console.error("Update package visibility error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update package visibility",
    });
  }
};
