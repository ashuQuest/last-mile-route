import express from "express";
import User from "../models/User.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Get current user profile
router.get("/me", authenticate, async (req, res) => {
  // Fetch fresh user data from database to get latest earnings
  const user = await User.findById(req.user._id).select("-passwordHash");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  
  res.json({
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    location: user.location,
    earnings: user.earnings || 0,
    deliveriesCompleted: user.deliveriesCompleted || 0
  });
});

// Admin: get all users
router.get("/", authenticate, requireRole("admin"), async (req, res) => {
  const users = await User.find().select("-passwordHash");
  res.json(users);
});

// Update user location (for live tracking of delivery partner or customer)
router.put("/location", authenticate, async (req, res) => {
  const { lat, lng } = req.body;
  if (typeof lat !== "number" || typeof lng !== "number") {
    return res.status(400).json({ message: "lat and lng are required numbers" });
  }

  req.user.location = { lat, lng };
  await req.user.save();

  res.json({
    id: req.user._id,
    location: req.user.location
  });
});

export default router;


