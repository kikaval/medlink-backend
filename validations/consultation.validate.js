import { z } from "zod";

export const consultationSchema = z.object({
  suspectedCategory: z.string("Please enter Suspected Category").trim(),
  symptoms: z.string("Please enter Suspected symptoms").trim(),
  severity: z.enum(["Mild", "Moderate", "Severe"], {
    error: "Please select severity",
  }),
  duration: z.string("Please enter duration").trim(),
});
