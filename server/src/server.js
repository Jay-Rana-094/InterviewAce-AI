import dotenv from "dotenv";
dotenv.config();
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

/*
 * Fail fast on missing config (Ponytail audit #5): a missing
 * JWT_SECRET used to throw per-request and a missing
 * MONGODB_URI started a silently broken server. Name the
 * missing variables, never their values.
 */
const missingEnv = ["JWT_SECRET", "MONGODB_URI"].filter(
  (name) => !process.env[name]
);

if (missingEnv.length > 0) {
  console.error(
    `❌ Missing required environment variable(s): ${missingEnv.join(", ")}. Set them in server/.env and restart.`
  );
  process.exit(1);
}

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();