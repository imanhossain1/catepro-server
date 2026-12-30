
import { ObjectId } from "mongodb";

import { getDB } from "../../../config/db.js";
import { packageCollectionName } from "../../package/model.js";

// 01. Manager নতুন Catering Package তৈরি করবে
export const createManagerPackage = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      image,
      pricePerPerson,
      minGuests,
      menuItems,
      additionalInfo,
      status,
    } = req.body;

    // প্রয়োজনীয় তথ্য যাচাই
    if (
      !name ||
      !description ||
      !category ||
      !pricePerPerson ||
      !minGuests
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required package information",
      });
    }

    // Price এবং guest সংখ্যা যাচাই
    if (
      Number(pricePerPerson) <= 0 ||
      Number(minGuests) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Price and minimum guests must be greater than zero",
      });
    }

    // Menu items array হতে হবে
    if (menuItems && !Array.isArray(menuItems)) {
      return res.status(400).json({
        success: false,
        message: "Menu items must be an array",
      });
    }

    // Manager ID JWT থেকে নেওয়া
    const managerId = String(
      req.user.sub || req.user.id || req.user.userId
    );

    if (!managerId || managerId === "undefined") {
      return res.status(401).json({
        success: false,
        message: "Manager ID not found",
      });
    }

    // নতুন Package document
    const newPackage = {
      name: name.trim(),
      description: description.trim(),
      category,
      image: image || "",
      pricePerPerson: Number(pricePerPerson),
      price: Number(pricePerPerson),
      minGuests: Number(minGuests),
      menuItems: menuItems || [],
      additionalInfo: additionalInfo || "",
      status: status === "draft" ? "draft" : "available",

      // Package-এর Manager ID
      managerId,

      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Database থেকে Package save
    const db = getDB();

    const result = await db
      .collection(packageCollectionName)
      .insertOne(newPackage);

    return res.status(201).json({
      success: true,
      message: "Catering package created successfully",
      data: {
        _id: result.insertedId,
        ...newPackage,
      },
    });
  } catch (error) {
    console.error("Create Manager Package Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create catering package",
    });
  }
};


// 02. Manager নিজের সব Catering Packages Load করবে
export const getManagerPackages = async (req, res) => {
  try {
    // JWT থেকে Manager ID নেওয়া
    const managerId = String(
      req.user.sub || req.user.id || req.user.userId
    );

    if (!managerId || managerId === "undefined") {
      return res.status(401).json({
        success: false,
        message: "Manager ID not found",
      });
    }

    // Database connection
    const db = getDB();

    // শুধু লগইন করা Manager-এর Packages খুঁজবে
    const packages = await db
      .collection(packageCollectionName)
      .find({
        managerId: managerId,
      })
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({
      success: true,
      message: "Manager packages fetched successfully",
      total: packages.length,
      data: packages,
    });
  } catch (error) {
    console.error("Get Manager Packages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch manager packages",
    });
  }
};



 
// 03. Manager একটি Package-এর Details দেখবে
export const getManagerPackageById = async (req, res) => {
  try {
    const { id } = req.params;
 console.log('single manager id client take id poya server', id)
    // Package ID যাচাই
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    // JWT থেকে Manager ID নেওয়া
    const managerId = String(
      req.user.sub || req.user.id || req.user.userId
    );

    const db = getDB();

    // শুধু নিজের Package খুঁজবে
    const packageData = await db
      .collection(packageCollectionName)
      .findOne({
        _id: new ObjectId(id),
        managerId,
      });

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    console.log("packages data nijer manager",packageData )
    return res.status(200).json({
      success: true,
      message: "Package details fetched successfully",
      data: packageData,
    });
  } catch (error) {
    console.error("Get Manager Package Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch package details",
    });
  }
};


// 04. Manager নিজের Package Update করবে
export const updateManagerPackage = async (req, res) => {
  try {
    const { id } = req.params;

    // Package ID যাচাই
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const {
      name,
      description,
      category,
      image,
      pricePerPerson,
      minGuests,
      menuItems,
      additionalInfo,
      status,
    } = req.body;

    // Update করার জন্য শুধু অনুমোদিত তথ্য নেওয়া
    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Package name is required",
        });
      }

      updateData.name = name.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description is required",
        });
      }

      updateData.description = description.trim();
    }

    if (category !== undefined) {
      updateData.category = category;
    }

    if (image !== undefined) {
      updateData.image = image;
    }

    if (pricePerPerson !== undefined) {
      if (
        !Number.isFinite(Number(pricePerPerson)) ||
        Number(pricePerPerson) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Price must be greater than zero",
        });
      }

      updateData.pricePerPerson = Number(pricePerPerson);

      // আগের Package-এর price field-ও আপডেট হবে
      updateData.price = Number(pricePerPerson);
    }

    if (minGuests !== undefined) {
      if (
        !Number.isInteger(Number(minGuests)) ||
        Number(minGuests) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum guests must be greater than zero",
        });
      }

      updateData.minGuests = Number(minGuests);
    }

    if (menuItems !== undefined) {
      if (!Array.isArray(menuItems)) {
        return res.status(400).json({
          success: false,
          message: "Menu items must be an array",
        });
      }

      updateData.menuItems = menuItems;
    }

    if (additionalInfo !== undefined) {
      updateData.additionalInfo = additionalInfo;
    }

    if (status !== undefined) {
      if (!["available", "draft"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid package status",
        });
      }

      updateData.status = status;
    }

    // ফাঁকা Update বন্ধ
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No package information provided for update",
      });
    }

    // Manager ID JWT থেকে নেওয়া
    const managerId = String(
      req.user.sub || req.user.id || req.user.userId
    );

    updateData.updatedAt = new Date();

    const db = getDB();

    // শুধু নিজের Package Update হবে
    const result = await db
      .collection(packageCollectionName)
      .updateOne(
        {
          _id: new ObjectId(id),
          managerId,
        },
        {
          $set: updateData,
        }
      );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    // Updated Package আবার Load
    const updatedPackage = await db
      .collection(packageCollectionName)
      .findOne({
        _id: new ObjectId(id),
        managerId,
      });

    return res.status(200).json({
      success: true,
      message: "Package updated successfully",
      data: updatedPackage,
    });
  } catch (error) {
    console.error("Update Manager Package Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update package",
    });
  }
};


// 05. Manager নিজের Package Delete করবে
export const deleteManagerPackage = async (req, res) => {
  try {
    const { id } = req.params;

    // Package ID যাচাই
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    // JWT থেকে Manager ID নেওয়া
    const managerId = String(
      req.user.sub || req.user.id || req.user.userId
    );

    const db = getDB();

    // শুধু নিজের Package Delete হবে
    const result = await db
      .collection(packageCollectionName)
      .deleteOne({
        _id: new ObjectId(id),
        managerId,
      });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });
  } catch (error) {
    console.error("Delete Manager Package Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete package",
    });
  }
};
