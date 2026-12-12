const router = require("express").Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");

function publicUser(user) {
  const { password, ...profile } = user.toObject();
  return profile;
}

router.post("/register", async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const user = await new User({
      username: req.body.username,
      email: req.body.email,
      password: hashedPassword,
    }).save();

    res.status(200).json(publicUser(user));
  } catch {
    res.status(500).json({ message: "Could not register user." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json("user not found");

    const validPassword = await bcrypt.compare(req.body.password, user.password);
    if (!validPassword) return res.status(400).json("wrong password");

    res.status(200).json(publicUser(user));
  } catch {
    res.status(500).json({ message: "Could not sign in." });
  }
});

module.exports = router;
