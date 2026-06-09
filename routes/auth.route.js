import {
  login,
  registerDoctor,
  registerPatient,
  getMe,
  getNewToken,
  logout,
} from "../controllers/auth.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import express from "express";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

router.post("/login", login);
router.post("/register/doctor", registerDoctor);
router.post("/register/patient", registerPatient);
router.get("/me", auth(), getMe);
router.post("/new-token", auth(process.env.JWT_REFRESH_SECRET), getNewToken);
router.post("/logout", auth(), logout);

export default router;
