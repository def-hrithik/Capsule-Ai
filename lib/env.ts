import { z } from "zod";

const EnvSchema = z.object({
  NEXT_PUBLIC_API_MODE: z.enum(["mock", "live"]).default("mock"),
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:8000/api/v1"),
});

export const env = EnvSchema.parse({
  NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
