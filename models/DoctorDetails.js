import mongoose, { Schema } from "mongoose";

const doctorSchema = new Schema(
  {
    doctorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    licenseNumber: {
      type: String,
      required: true,
      unique: true,
    },
    specialty: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      required: true,
    },
    qualification: {
      type: String,
      required: true,
    },
    consultationCategories: {
      type: [String],
      required: true,
      enum: [
        "General Illness",
        "Fever",
        "Cold & Flu",
        "Respiratory Problems",
        "Headache & Migraine",
        "Stomach Issues",
        "Skin Conditions",
        "Body Pain",
        "Mental Health",
        "Heart & Cardiovascular",
        "Eye Problems",
        "Ear, Nose & Throat",
        "Children & Pediatrics",
        "Women’s Health",
        "Men’s Health",
        "Infections",
        "Allergies",
        "Nutrition & Diet",
        "Chronic Conditions",
        "Other",
      ],
    },
  },
  { timestamps: true },
);

const Doctor = mongoose.model("Doctor", doctorSchema);
export default Doctor;
