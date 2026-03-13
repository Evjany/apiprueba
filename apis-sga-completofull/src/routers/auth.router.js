import { Router } from "express";
import { loginUser } from "../controllers/auth.controller.js";

const router = Router();

// 🔐 LOGIN
router.post("/login", loginUser);

export default router;