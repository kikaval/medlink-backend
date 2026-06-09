import { z } from "zod";

export const patientRegSchema = z.object({
  fullName: z.string("Fullname is required").trim(),
  email: z.email("Enter a valid email address").trim(),
  phoneNumber: z.string("Phone number is required").trim(),
  password: z.string("Password is required").trim(),
  confirmPassword: z.string("Confirm password is required").trim(),
});
