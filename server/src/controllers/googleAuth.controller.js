import { OAuth2Client } from "google-auth-library";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import dotenv from "dotenv";

dotenv.config();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        success: false,
        message: "Google credential missing",
      });
    }
console.log("========== GOOGLE LOGIN ==========");
console.log("Backend Client ID:", process.env.GOOGLE_CLIENT_ID);
console.log("Credential received:", credential ? "YES" : "NO");
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const {
      sub,
      email,
      name,
      picture,
      email_verified,
    } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      // Generate a random password because your schema requires one
      const randomPassword = Math.random()
        .toString(36)
        .slice(-12);

      const hashedPassword = await bcrypt.hash(
        randomPassword,
        10
      );

      user = await User.create({
        name,
        email,
        password: hashedPassword,

        googleId: sub,
        provider: "google",

        avatar: picture,
        isVerified: email_verified,
      });
    } else {
      // Link Google account if it already exists
      if (!user.googleId) {
        user.googleId = sub;
      }

      user.provider = "google";

      if (!user.avatar) {
        user.avatar = picture;
      }

      user.isVerified = true;

      await user.save();
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Google Login Successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });

  } catch (err) {
console.error("Google Auth Error");
console.error(err);
    return res.status(500).json({
      success: false,
      message: "Google Authentication Failed",
    });
  }
};