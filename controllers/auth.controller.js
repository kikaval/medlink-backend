import { patientRegSchema } from "../validations/patient.validate.js";
import { doctorRegSchema } from "../validations/doctor.validate.js";
import { loginSchema } from "../validations/login.validate.js";
import { consultationSchema } from "../validations/consultation.validate.js";
import User from "../models/User.js";
import Doctor from "../models/DoctorDetails.js";
import { newAccessToken, newRefreshToken } from "../utils/functions.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import RefreshToken from "../models/RefreshToken.js";
import {
  BadRequestError,
  NotFoundError,
  STATUS_CODE,
} from "../errors/errors.js";

// patient registration
export const registerPatient = async (req, res) => {
  // parse request data
  const { fullName, email, phoneNumber, password, confirmPassword } =
    patientRegSchema.parse(req.body);

  // check if passwords match
  if (password !== confirmPassword) {
    throw new BadRequestError("Passwords do not match");
  }

  // check if user exists
  const user = await User.findOne({ email });
  if (user) throw new BadRequestError("User already exists");

  // encrypt password
  const hashedPassword = await bcrypt.hash(password, 13);

  //   attempt to save user
  const newUser = new User({
    fullName,
    email,
    phoneNumber,
    password: hashedPassword,
  });

  //   generate jwts
  const access_token = newAccessToken(newUser);
  const refresh_token = newRefreshToken(newUser);

  await newUser.save();

  //   store refresh token
  const refreshToken = new RefreshToken({
    token: refresh_token,
    user: newUser._id,
  });
  await refreshToken.save();

  //   remove password from response
  const { password: pwd, ...userData } = newUser._doc;

  //   return response
  return res.status(STATUS_CODE.CREATED).json({
    message: "User Registered Successfully",
    user: userData,
    access_token,
    refresh_token,
  });
};

// doctor registration
export const registerDoctor = async (req, res) => {
  const {
    fullName,
    email,
    phoneNumber,
    password,
    confirmPassword,
    licenseNumber,
    specialty,
    experience,
    qualification,
    consultationCategories,
  } = doctorRegSchema.parse(req.body);

  // check if user exists
  const user = await User.findOne({ email });
  if (user) throw new BadRequestError("User already exists");

  // encrypt password
  const hashedPassword = await bcrypt.hash(password, 13);

  //   attempt to save user
  const newUser = new User({
    fullName,
    email,
    phoneNumber,
    role: "doctor",
    password: hashedPassword,
  });

  //   generate jwts
  const access_token = newAccessToken(newUser);
  const refresh_token = newRefreshToken(newUser);

  await newUser.save();

  //   store doctor details
  const doctorDetails = new Doctor({
    doctorId: newUser._id,
    licenseNumber,
    specialty,
    experience,
    qualification,
    consultationCategories,
  });

  await doctorDetails.save();

  //   store refresh token
  const refreshToken = new RefreshToken({
    token: refresh_token,
    user: newUser._id,
  });
  await refreshToken.save();

  //   remove password from response
  const { password: pwd, ...userData } = newUser._doc;

  //   return response
  return res.status(STATUS_CODE.CREATED).json({
    message: "User Registered Successfully",
    user: { ...userData, ...doctorDetails.toObject() },
    access_token,
    refresh_token,
  });
};

// login
export const login = async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);

  // check for User
  const user = await User.findOne({ email });

  if (!user) {
    throw NotFoundError("Invalid email or password");
  }

  // confirm password
  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    throw NotFoundError("Invalid email or password");
  }

  const access_token = newAccessToken(user);
  const refresh_token = newRefreshToken(user);

  // update refresh token
  await RefreshToken.updateOne({ user: user._id }, { token: refresh_token });

  const { password: pwd, ...userData } = user._doc;

  let doctorDetails = null;

  if (userData.role === "doctor") {
    doctorDetails = await Doctor.findOne({ doctorId: user._id });
  }

  return res.status(STATUS_CODE.CREATED).json({
    message: "User Logged In Successfully",
    user: doctorDetails
      ? { ...userData, ...doctorDetails.toObject() }
      : userData,
    access_token,
    refresh_token,
  });
};

// refresh token
export const getNewToken = async (req, res) => {
  const user = req.user;

  // check if user logged out
  const loggedOut = await RefreshToken.findOne({ user: user._id });
  if (loggedOut.token == "") throw BadRequestError("User already Logged out");

  // generate token
  const token = newAccessToken(user);

  return res.status(STATUS_CODE.CREATED).json({ access_token: token });
};

// logout
export const logout = async (req, res) => {
  const user = req.user;

  await RefreshToken.updateOne({ user: user._id }, { token: "" });

  return res
    .status(STATUS_CODE.SUCCESS)
    .json({ message: "Logged Out Successfully" });
};

// get me
export const getMe = async (req, res) => {
  const user = req.user;

  const doctorDetails = await Doctor.findOne({ doctorId: user._id });

  return res.status(STATUS_CODE.CREATED).json({
    message: "User Data Retrieved",
    user: doctorDetails
      ? { ...user._doc, ...doctorDetails.toObject() }
      : user._doc,
  });
};
