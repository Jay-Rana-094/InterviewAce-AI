import dotenv from "dotenv";
dotenv.config();
console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
console.log("Cloud API Key:", process.env.CLOUDINARY_API_KEY);
console.log("Cloud API Secret:", process.env.CLOUDINARY_API_SECRET);
console.log("OpenRouter key loaded:", process.env.OPENROUTER_API_KEY);
console.log("AI Model:", process.env.AI_MODEL);
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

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