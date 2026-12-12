const mongoose = require("mongoose");

const ConversationSchema = new mongoose.Schema(
  {
    pairKey: { type: String, unique: true, sparse: true },
    members: {
      type: Array,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Conversation", ConversationSchema);
