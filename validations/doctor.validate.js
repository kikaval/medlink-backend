import { z } from "zod";

export const doctorRegSchema = z.object({
  fullName: z.string("Fullname is required").trim(),
  email: z.email("Enter a valid email address").trim(),
  phoneNumber: z.string("Phone number is required").trim(),
  password: z.string("Password is required").trim(),
  confirmPassword: z.string("Confirm password is required").trim(),
  licenseNumber: z.string("License number is required").trim(),
  specialty: z.string("Speciality is required").trim(),
  experience: z.number("Experience is required").min(1),
  qualification: z.string("Qualification is required").trim(),
  consultationCategories: z
    .array(z.string())
    .min(1, "At least one category is required"),
});
