import mongoose, { Schema } from "mongoose";

const consultationSchema = new mongoose.Schema(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    suspectedCategory: {
      type: String,
      required: true,
    },

    symptoms: {
      type: String,
      required: true,
      trim: true,
    },

    severity: {
      type: String,
      enum: ["Mild", "Moderate", "Severe"],
    },

    duration: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true },
);

const Consultation = mongoose.model("Consultation", consultationSchema);
export default Consultation;
