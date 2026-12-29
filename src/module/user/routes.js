import express from "express";

// // User Controller থেকে Data Load Function
import { getAllUsers } from "./controller.js";

const router = express.Router();


// // GET: MongoDB থেকে সব User Load
router.get("/",  getAllUsers);

export default router;


