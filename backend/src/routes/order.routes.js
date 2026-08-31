import express from "express";
import Order from "../models/Order.js";
import Store from "../models/Store.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Customer: create order
router.post("/", authenticate, requireRole("customer"), async (req, res) => {
  const { items, storeId, customerLocation } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Order items are required" });
  }
  if (!storeId || !customerLocation?.lat || !customerLocation?.lng) {
    return res.status(400).json({ message: "storeId and customerLocation.lat/lng are required" });
  }

  const store = await Store.findById(storeId);
  if (!store) {
    return res.status(404).json({ message: "Store not found" });
  }

  const order = await Order.create({
    items,
    store: store._id,
    user: req.user._id,
    customerLocation
  });

  res.status(201).json(order);
});

// Customer: my orders
router.get("/my", authenticate, requireRole("customer"), async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("store")
    .populate("deliveryPartner", "name email role");
  res.json(orders);
});

// Get all orders (admin sees all, customer sees their own, delivery partner sees assigned)
router.get("/", authenticate, async (req, res) => {
  let query = {};
  if (req.user.role === "customer") {
    query.user = req.user._id;
  }
  // Delivery partners can see all orders to find available ones and their assigned ones
  // No filter for delivery_partner - they need to see all to filter client-side

  const orders = await Order.find(query)
    .populate("user", "name email")
    .populate("store")
    .populate("deliveryPartner", "name email role location")
    .populate("customer", "name email")
    .sort({ createdAt: -1 }); // Sort by newest first
  res.json(orders);
});

// Customer: cancel order
router.patch("/:orderId/cancel", authenticate, requireRole("customer"), async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only cancel your own orders" });
  }

  if (["delivered", "out_for_delivery"].includes(order.status)) {
    return res.status(400).json({ message: "Cannot cancel order that is out for delivery or delivered" });
  }

  order.status = "cancelled";
  await order.save();

  res.json(order);
});

// Customer: submit review for delivered order
router.patch("/:orderId/review", authenticate, requireRole("customer"), async (req, res) => {
  const { rating, comment } = req.body;
  const order = await Order.findById(req.params.orderId)
    .populate("deliveryPartner", "name email");

  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can only review your own orders" });
  }

  if (order.status !== "delivered") {
    return res.status(400).json({ message: "Can only review delivered orders" });
  }

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5" });
  }

  order.review = {
    rating,
    comment: comment || "",
    reviewedAt: new Date()
  };
  await order.save();

  // Update partner's average rating if they have reviews
  if (order.deliveryPartner) {
    const partnerOrders = await Order.find({
      deliveryPartner: order.deliveryPartner._id,
      status: "delivered",
      "review.rating": { $exists: true }
    });
    
    if (partnerOrders.length > 0) {
      const avgRating = partnerOrders.reduce((sum, o) => sum + (o.review?.rating || 0), 0) / partnerOrders.length;
      // Note: We could store this in User model, but for now we calculate on the fly
    }
  }

  res.json(order);
});

export default router;


