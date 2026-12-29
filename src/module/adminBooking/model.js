
import { getDB } from "../../config/db.js";

// Admin-এর জন্য bookings collection
export const getBookingsCollection = () => {
  const database = getDB();
  return database.collection("bookings");
};