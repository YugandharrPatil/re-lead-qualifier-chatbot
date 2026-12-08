import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import { env } from "@/env";

export const google = createGoogleGenerativeAI({
  apiKey: env.GEMINI_API_KEY || "",
});

export const nvidia = createOpenAI({
  apiKey: env.NVIDIA_NIM_API_KEY,
  baseURL: "https://integrate.api.nvidia.com/v1",
});
