import mongoose from "mongoose";

// One document per user holding their AI Coach conversation.
// The widget loads this on open, so the chat survives page
// refreshes and logins. Messages are capped (see the controller)
// so the document never grows without bound.
const coachChatSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    messages: [
      {
        role: {
          type: String,
          enum: ["user", "assistant"],
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

const CoachChat = mongoose.model("CoachChat", coachChatSchema);

export default CoachChat;
