
import express from "express";
import {
  getAllPackages,
  getPackageById,
} from "./controller.js";

const router = express.Router();

// GET all packages
router.get("/", getAllPackages);

// GET single package by ID
router.get("/:id", getPackageById);

export default router;
