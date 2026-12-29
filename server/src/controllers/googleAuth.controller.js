import { OAuth2Client } from "google-auth-library";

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
console.log("Credential received:", credential ? "YES" : "NO");
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const {
      sub,
      name,
      picture,
      email_verified,
    } = payload;

    // Same boundary normalization as local auth (audit #5).
    const email =
      typeof payload.email === "string"
        ? payload.email.trim().toLowerCase()
        : "";

    /*
     * Never link (or create) an account from an unverified
     * Google email: anyone could register a Google account with
     * someone else's address and take over the local account
     * that matches it.
     */
    if (!email || email_verified !== true) {
      return res.status(401).json({
        success: false,
        message: "Google email is not verified.",
      });
    }

    let user = await User.findOne({ email });

    if (!user) {
      // Generate a random password because your schema requires one
      const randomPassword = Math.random()
        .toString(36)
        .slice(-12);

      // Plain value: the User pre-save hook hashes it. (This
      // used to pre-hash, so the stored password was a hash of
      // a hash — harmless for Google-only accounts, a trap if
      // password login were ever enabled for them.)
      user = await User.create({
        name,
        email,
        password: randomPassword,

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