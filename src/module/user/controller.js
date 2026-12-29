
import { getDB } from "../../config/db.js";
import {USER_COLLECTION } from "./model.js"

// Admin: MongoDB থেকে সব Registered User নিয়ে আসবে
export const getAllUsers = async (req, res) => {
  try {
    // MongoDB Database Connection নেওয়া
    const db = getDB();

    // User Collection থেকে সব User পাওয়া
    const users = await db
      .collection(USER_COLLECTION)
      .find(
        {},
        {
          // Password বা sensitive authentication তথ্য পাঠানো হবে না
          projection: {
            password: 0,
            passwordHash: 0,
            resetPasswordToken: 0,
          },
        }
      )
      // সর্বশেষ Registered User আগে দেখাবে
      .sort({ createdAt: -1 })
      .toArray();

    // সফলভাবে User পাওয়া গেলে Response পাঠাবে
    return res.status(200).json({
      success: true,
      message: "All users fetched successfully",
      totalUsers: users.length,
      data: users,
    });
  } catch (error) {
    // Server Terminal-এ Error দেখাবে
    console.error("Get All Users Error:", error);

    // Client-কে Error Response পাঠাবে
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};
