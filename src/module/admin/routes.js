
import express from "express";

import {
  getAllPackagesForAdmin,
  updatePackageVisibility,
} from "./controller.js";

import { verifyToken } from "../../middleware/verifyToken.js";
import { verifyRole } from "../..//middleware/verifyRole.js";

const router = express.Router();

// সব Admin route-এ Token এবং Admin Role যাচাই
router.use(verifyToken);
router.use(verifyRole("admin"));

// Admin: সব Package দেখা
router.get("/", getAllPackagesForAdmin);

// Admin: Package visibility পরিবর্তন
router.patch("/:id/visibility", updatePackageVisibility);

export default router;
