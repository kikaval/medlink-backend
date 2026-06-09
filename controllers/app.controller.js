import { STATUS_CODE } from "../errors/errors.js";
import Consultation from "../models/Consultation.js";
import Doctor from "../models/DoctorDetails.js";
import User from "../models/User.js";
import { consultationSchema } from "../validations/consultation.validate.js";
import Notification from "../models/Notification.js";
import { formatDate } from "../utils/functions.js";
import {
  BadRequestError,
  UnAuthenticatedError,
  UnauthourizedError,
  NotFoundError,
} from "../errors/errors.js";
import RefreshToken from "../models/RefreshToken.js";

// get notifications - (doctor and patient only)
export const getNotifications = async (req, res) => {
  const user = req.user;
  const notificationsData = await Notification.find({
    userId: user._id,
  });

  const notifications = notificationsData.map((notification) => {
    return {
      id: notification._id,
      category: notification.type,
      title: notification.title,
      description: notification.message,
      unread: notification.status == "unread" ? false : true,
      timestamp: notification.createdAt,
      action:
        notification.type == "doctor-message" ||
        notification.type == "patient-message"
          ? "View Details"
          : "Mark as Read",
      icon:
        notification.type == "doctor-message" ||
        notification.type == "patient-message"
          ? "fas fa-user-md"
          : "fas fa-bell",
      actionIcon:
        notification.type == "doctor-message" ||
        notification.type == "patient-message"
          ? "fas fa-eye"
          : "fas fa-check",
    };
  });

  //   return response
  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Notifications Retrieved Successfully",
    notifications,
  });
};

// get my doctors - (patient only)
export const getMyDoctors = async (req, res) => {
  // check if user is a patient
  const user = req.user;

  if (user.role !== "patient") {
    throw new UnauthourizedError("User is not a patient");
  }

  // get consultations
  const consultations = await Consultation.find({
    patientId: req.user.id,
    status: { $ne: "rejected" },
  }).populate("doctorId", "fullName");

  // grouped doctors object
  const doctorsMap = {};

  // streamline consultations
  for (const consultation of consultations) {
    const doctorId = consultation.doctorId._id.toString();

    // check if doctor online
    const isDoctorLoggedIn = await RefreshToken.findOne({
      user: consultation.doctorId._id,
    });

    const online = !!isDoctorLoggedIn?.token;

    // create doctor only once
    if (!doctorsMap[doctorId]) {
      doctorsMap[doctorId] = {
        id: doctorId,

        name: consultation.doctorId.fullName,

        specialty: consultation.suspectedCategory,

        status: consultation.status,

        online,

        lastMessage: "No messages yet",

        lastTime: formatDate(consultation.updatedAt),

        unread: 0,

        avatarIcon: "fas fa-user-md",

        consultations: [],

        messages: [],
      };
    }

    // add consultation
    doctorsMap[doctorId].consultations.push({
      id: consultation._id,

      date: formatDate(consultation.createdAt),

      category: consultation.suspectedCategory,

      symptoms: consultation.symptoms,

      status: consultation.status,
    });
  }

  // convert object to array
  const doctors = Object.values(doctorsMap);

  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Doctors Retrieved Successfully",
    doctors,
  });
};

// get patients  - (doctor only)
export const getMyPatients = async (req, res) => {
  // check if user is a doctor
  const user = req.user;

  if (user.role !== "doctor") {
    throw new UnauthourizedError("User is not a doctor");
  }

  const consultations = await Consultation.find({
    doctorId: req.user.id,
    status: { $ne: "rejected" },
  })
    .populate("patientId", "fullName")
    .sort({ updatedAt: -1 });

  // grouped patients object
  const patientsMap = {};

  for (const consultation of consultations) {
    const patientId = consultation.patientId._id.toString();

    // create patient once
    if (!patientsMap[patientId]) {
      patientsMap[patientId] = {
        id: patientId,

        name: consultation.patientId.fullName,

        category: consultation.suspectedCategory,

        lastMessage:
          consultation.status === "pending"
            ? "Awaiting approval..."
            : "Patient consultation active",

        status: consultation.status,

        unread: consultation.status === "pending",

        time: formatDate(consultation.updatedAt),

        avatar: "fas fa-user",

        consultations: [],
      };
    }

    // add consultation
    patientsMap[patientId].consultations.push({
      id: consultation._id,

      category: consultation.suspectedCategory,

      symptoms: consultation.symptoms,

      severity: consultation.severity,

      duration: consultation.duration,

      status: consultation.status,

      date: formatDate(consultation.createdAt),
    });
  }

  // convert grouped object to array
  const patients = Object.values(patientsMap);

  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Patients Retrieved Successfully",
    patients,
  });
};

// get all doctors - (admin only)
export const getAllDoctors = async (req, res) => {
  const user = req.user;
  const doctors = await Doctor.find().populate(
    "doctorId",
    "fullName email phoneNumber role",
  );
  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Doctors Retrieved Successfully",
    doctors,
  });
};

// get all patients - (admin only)
export const getAllPatients = async (req, res) => {
  const user = req.user;
  const patients = await User.find({ role: "patient" }).select(
    "-password -role",
  );

  //   return response
  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Patients Retrieved Successfully",
    patients,
  });
};

// get doctors for a consultation - (patient only)
export const getConsultationDoctors = async (req, res) => {
  // check if user is a patient
  const user = req.user;
  if (user.role !== "patient")
    throw new UnauthourizedError("User is not a patient");

  // validate request body
  const { suspectedCategory } = req.body;
  if (!suspectedCategory)
    throw new BadRequestError("Please enter suspected category");

  // get doctors based on category
  const doctorsData = await Doctor.find({
    consultationCategories: suspectedCategory,
  })
    .populate("doctorId", "fullName")
    .select("speciality experience doctorId");

  const doctors = doctorsData.map((doctor) => ({
    name: doctor.doctorId.fullName,
    specialty: doctor.specialty,
    experience: doctor.experience,
    id: doctor.doctorId._id,

    // temporary mock fields
    online: true,
    consultations: 1250,
    bio: "Compassionate primary care for general illnesses.",
    avatar: "fas fa-user-md",
  }));

  //   return doctor list;
  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Doctors Retrieved Successfully",
    doctors,
  });
};

// store a consulation - (patient only)
export const storeConsultation = async (req, res) => {
  // check if user is a patient
  const user = req.user;
  if (user.role !== "patient")
    throw new UnauthourizedError("User is not a patient");

  // validate request body
  const { suspectedCategory, symptoms, severity, duration } =
    consultationSchema.parse(req.body);

  //   get doctor id
  const { doctorId } = req.body;
  if (!doctorId) throw new BadRequestError("Please enter doctor id");

  // verify doctor exists
  const doctor = await User.findById(doctorId);

  if (!doctor) {
    throw new NotFoundError("Doctor not found");
  }

  // check if doctor and patient already have a consultation
  const consultation = await Consultation.findOne({
    patientId: user._id,
    doctorId,
  });

  let status = "";

  if (consultation && consultation.status == "accepted") {
    status = "accepted";
  } else {
    status = "pending";
  }

  //   store consultation
  const newConsultation = new Consultation({
    patientId: user._id,
    doctorId,
    suspectedCategory,
    symptoms,
    severity,
    duration,
    status,
  });

  await newConsultation.save();

  // store notification for doctor
  const notification = new Notification({
    userId: doctorId,
    type: "request",
    title: "New Consultation Request",
    message: `New Consultation Request from ${user.fullName}`,
    status: "unread",
  });

  await notification.save();

  //   return response
  return res.status(STATUS_CODE.CREATED).json({
    message: "Consultation Stored Successfully",
    consultation: newConsultation,
  });
};

// update a consulation - (doctor only)
export const updateConsultation = async (req, res) => {
  // check if user is a doctor
  const user = req.user;
  if (user.role !== "doctor")
    throw new UnauthourizedError("User is not a doctor");

  // validate request body
  const { consultationId, status } = req.body;

  //   get consultation
  const consultation = await Consultation.findOne({
    _id: consultationId,
    doctorId: user._id,
  });

  if (!consultation) {
    throw new NotFoundError("Consultation not found");
  }

  // update consultation
  consultation.status = status;
  await consultation.save();

  // update all other consulatation of the patient and doctor
  await Consultation.updateMany(
    {
      patientId: consultation.patientId,
      doctorId: user._id,
      status: "pending",
    },
    {
      $set: {
        status: status,
      },
    },
  );

  // store notification for patient
  const notification = new Notification({
    userId: consultation.patientId,
    type: "request-accepted",
    title: "Consultation Request Accepted",
    message: `Consultation Request Accepted from ${user.fullName}`,
    status: "unread",
  });

  await notification.save();

  //   return response
  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Consultation Updated Successfully",
    consultation,
  });
};

// gat my consultations - (patient only)
export const getMyConsultations = async (req, res) => {
  // check if user is a patient
  const user = req.user;
  if (user.role !== "patient")
    throw new UnauthourizedError("User is not a patient");

  // get consultations
  const consultationData = await Consultation.find({
    patientId: req.user.id,
    status: { $ne: "rejected" },
  }).populate("doctorId", "fullName");

  const consultations = consultationData.map((consultation) => {
    return {
      doctor: consultation.doctorId.fullName,
      reason: consultation.suspectedCategory,
      status:
        consultation.status.charAt(0).toUpperCase() +
        consultation.status.slice(1),
      date: formatDate(consultation.createdAt),
    };
  });

  //   return response
  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Consultations Retrieved Successfully",
    consultations,
  });
};

// get all consultations - (admin only)
export const getAllConsultations = async (req, res) => {
  const consulatationsData = await Consultation.find()
    .populate("patientId doctorId", "fullName")
    .select("suspectedCategory status createdAt");

  const consulatations = consulatationsData.map((consultation) => {
    return {
      id: consultation._id,
      patient: consultation.patientId.fullName,
      doctor: consultation.doctorId.fullName,
      category: consultation.suspectedCategory,
      status: consultation.status,
      date: formatDate(consultation.createdAt),
    };
  });

  return res.status(STATUS_CODE.SUCCESS).json({
    message: "Consultations Retrieved Successfully",
    consultations: consulatations,
  });
};
