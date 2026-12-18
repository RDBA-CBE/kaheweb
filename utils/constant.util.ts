export const base = "/kahe";

/** Live Next.js site URL (app pages). PDF uploads stay on kahedu.edu.in. */
export const SITE_BASE_URL = "https://kaheweb.vercel.app";

/** Groq chatbot — keys come from .env.local (GROQ_API_KEY), never hardcoded. */
export const GROQ_API_KEY = process.env.GROQ_API_KEY || "";
export const GROQ_MODEL = "openai/gpt-oss-120b";

