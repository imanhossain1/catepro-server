import { getDB } from "../../config/db.js";
import { packageCollectionName } from "./model.js";

import { ObjectId } from "mongodb";

// Client এবং database-এর দুটো price field একইভাবে ব্যবহার করতে পারে।
const normalizePackage = (packageData) => {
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
};

// সব Catering Package Fetch করা
export const getAllPackages = async (req, res) => {
  try {
    const db = getDB();

    const packages = await db
      .collection(packageCollectionName)
      .find({ status: "available" })
      .sort({ _id: -1 })
      .toArray();

    const normalizedPackages = packages.map(normalizePackage);

    res.status(200).json({
      success: true,
      message: "Packages fetched successfully",
      total: normalizedPackages.length,
      data: normalizedPackages,
    });
  } catch (error) {
    console.error("Get packages error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch packages",
    });
  }
};



// ID দিয়ে একটি Catering Package Fetch
export const getPackageById = async (req, res) => {
  try {
    const db = getDB();
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const packageData = await db
      .collection(packageCollectionName)
      .findOne({ _id: new ObjectId(id) });

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    res.status(200).json({
      success: true,
      data: normalizePackage(packageData),
    });
  } catch (error) {
    console.error("Get package error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch package",
    });
  }
};
