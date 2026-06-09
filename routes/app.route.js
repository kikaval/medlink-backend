import {
  getMyDoctors,
  getAllDoctors,
  getAllPatients,
  getConsultationDoctors,
  getMyPatients,
  getNotifications,
  storeConsultation,
  updateConsultation,
  getMyConsultations,
  getAllConsultations,
} from "../controllers/app.controller.js";
import { auth, admin } from "../middlewares/auth.middleware.js";
import express from "express";
import dotenv from "dotenv";
import { ro } from "zod/locales";

dotenv.config();
const router = express.Router();

// routes
router.get("/get-my-doctors", auth(), getMyDoctors);
router.get("/get-all-doctors", admin(), getAllDoctors);
router.get("/get-all-patients", admin(), getAllPatients);
router.post("/get-consultation-doctors", auth(), getConsultationDoctors);
router.get("/get-my-patients", auth(), getMyPatients);
router.get("/notifications", auth(), getNotifications);
router.post("/book-consultation", auth(), storeConsultation);
router.post("/confirm-consultation", auth(), updateConsultation);
router.get("/get-my-consultations", auth(), getMyConsultations);
router.get("/get-all-consultations", admin(), getAllConsultations);

export default router;
