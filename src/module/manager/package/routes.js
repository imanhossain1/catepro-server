
import express from "express";

import {
  createManagerPackage,
  getManagerPackages,
  getManagerPackageById,
  updateManagerPackage,
  deleteManagerPackage,
} from "./controller.js";

import { verifyToken } from "../../../middleware/verifyToken.js";
import { verifyRole } from "../../../middleware/verifyRole.js";

const router = express.Router();

// Manager Authentication
router.use(verifyToken);
router.use(verifyRole("manager"));

// 01. Get All Manager Packages
router.get("/", getManagerPackages);

// 02. Get Single Manager Package Details
router.get("/:id", getManagerPackageById);

// 03. Create Manager Package
router.post("/", createManagerPackage);

// 04. Update Manager Package
router.patch("/:id", updateManagerPackage);

// 05. Delete Manager Package
router.delete("/:id", deleteManagerPackage);

export default router;

