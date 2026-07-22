import cloudinary from "../config/cloudinary.js";
import User from "../models/User.js";

export const uploadAvatar = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!req.file) {
      return res.status(400).json({
        message: "No image uploaded.",
      });
    }

    const image = req.file.buffer.toString("base64");

    const uploadResult = await cloudinary.uploader.upload(
      `data:${req.file.mimetype};base64,${image}`,
      {
        folder: "InterviewAceAI/avatars",
      }
    );

    const user = await User.findByIdAndUpdate(
      userId,
      {
        avatar: uploadResult.secure_url,
      },
      {
        new: true,
      }
    ).select(
      "name email avatar targetCompany preferredLanguage weeklyGoal"
    );

    res.json(user);

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};

export const deleteAvatar = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.avatar = "";

    await user.save();

    res.json(user);

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
};