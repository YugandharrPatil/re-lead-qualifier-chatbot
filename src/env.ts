import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    TURSO_DATABASE_URL: z.string().url(),
    TURSO_API_KEY: z.string().min(1),
    GEMINI_API_KEY: z.string().optional(),
    NVIDIA_NIM_API_KEY: z.string().min(1).optional(),
    CAL_API_KEY: z.string().min(1),
    CAL_EVENT_TYPE_ID: z.coerce.number(),
    TELEGRAM_BOT_TOKEN: z.string().min(1),
    TELEGRAM_CHAT_ID: z.string().min(1),
    LANGFUSE_SECRET_KEY: z.string().min(1).optional(),
    LANGFUSE_PUBLIC_KEY: z.string().min(1).optional(),
    LANGFUSE_BASEURL: z.string().url().optional(),
  },
  client: {},
  // For Next.js >= 13.4.4, you only need to destructure client variables:
  experimental__runtimeEnv: {},
});
