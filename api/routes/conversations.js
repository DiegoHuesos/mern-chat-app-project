const router = require("express").Router();
const User = require("../models/User");
const Conversation = require("../models/Conversation");

router.post("/", async (req, res) => {
  const members = [req.body.senderId, req.body.receiverId];
  if (!members.every((id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id))) {
    return res.status(400).json({ message: "Two valid user IDs are required." });
  }
  const ids = members.map((id) => id.toLowerCase()).sort();
  if (ids[0] === ids[1]) {
    return res.status(400).json({ message: "Select a different user." });
  }
  const pairKey = ids.join(":");
  try {
    const existing = await Conversation.findOne({ members: { $all: ids, $size: 2 } }).sort({ _id: 1 });
    if (existing) return res.json(existing);
    const count = await User.countDocuments({ _id: { $in: ids } });
    if (count !== 2) return res.status(404).json({ message: "User not found." });
    await Conversation.init();
    const conversation = await Conversation.findOneAndUpdate(
      { pairKey },
      { $setOnInsert: { pairKey, members: ids } },
      { upsert: true, returnDocument: "after" }
    );
    res.json(conversation);
  } catch (error) {
    if (error.code === 11000) {
      const existing = await Conversation.findOne({ pairKey }).catch(() => null);
      if (existing) return res.json(existing);
    }
    res.status(500).json({ message: "Could not start conversation." });
  }
});

//get conv of a user

router.get("/:userId", async (req, res) => {
  try {
    const conversation = await Conversation.find({
      members: { $in: [req.params.userId] },
    });
    res.status(200).json(conversation);
  } catch (err) {
    res.status(500).json(err);
  }
});

// get conv includes two userId

router.get("/find/:firstUserId/:secondUserId", async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      members: { $all: [req.params.firstUserId, req.params.secondUserId] },
    });
    res.status(200).json(conversation)
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
