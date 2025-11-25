const router = require("express").Router();
const User = require("../models/User");
const Config = require("../models/Config");

// Generate unique referral code
const generateReferralCode = () =>
  Math.random().toString(36).substring(2, 8).toUpperCase();


// ----------------------
// POST /register
// ----------------------
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const referralCode = generateReferralCode();

    const newUser = new User({
      name,
      email,
      password,
      referralCode,
    });

    await newUser.save();

    res.json({
      message: "User registered successfully",
      referralCode: referralCode,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ---------------------------
// POST /apply-referral
// ---------------------------
router.post("/apply-referral", async (req, res) => {
  try {
    const { userId, referralCode } = req.body;

    const user = await User.findById(userId);
    const referrer = await User.findOne({ referralCode });

    if (!referrer)
      return res.status(400).json({ error: "Invalid referral code" });

    // Prevent user from using their own code
    if (referrer._id.toString() === user._id.toString()) {
      return res.status(400).json({ error: "Cannot use your own referral code" });
    }

    // Get reward coin amount from "config" collection
    const config = await Config.findOne();

    user.coins += config.rewardCoins;
    await user.save();

    res.json({
      message: "Referral applied successfully",
      totalCoins: user.coins,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
