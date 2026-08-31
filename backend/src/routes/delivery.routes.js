   import express from "express";
import Order from "../models/Order.js";
import User from "../models/User.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();


router.get("/assigned", authenticate, requireRole("delivery_partner"), async (req, res) => {
  const orders = await Order.find({
    deliveryPartner: req.user._id,
    status: { $ne: "delivered" }
  })
  
    .populate("store")
    .populate("user", "name email location");
  
  const filteredOrders = orders.filter(order => {
    
    return order.deliveryPartner && 
           (order.deliveryPartner._id?.toString() === req.user._id.toString() || 
            order.deliveryPartner.toString() === req.user._id.toString());
  });
  res.json(filteredOrders);
});

// Admin: assign delivery partner to order
router.post("/:orderId/assign/:partnerId", authenticate, requireRole("admin"), async (req, res) => {
  const { orderId, partnerId } = req.params;
  const order = await Order.findByIdAndUpdate(
    orderId,
    { deliveryPartner: partnerId, status: "accepted" },
    { new: true }
  )
    .populate("store")
    .populate("user", "name email location")
    .populate("deliveryPartner", "name email");

  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

// Delivery partner: update status progression along delivery flow
router.patch("/:orderId/status", authenticate, requireRole("delivery_partner"), async (req, res) => {
  const { status, paymentMethod, upiId } = req.body;
  const allowed = ["accepted", "picked", "out_for_delivery", "delivered"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const order = await Order.findOne({ _id: req.params.orderId, deliveryPartner: req.user._id })
    .populate("store")
    .populate("user", "name email location");

  if (!order) return res.status(404).json({ message: "Order not found or not assigned to you" });

  // If status is changing to "delivered", require payment method and calculate earnings
  if (status === "delivered" && order.status !== "delivered") {
    // Payment method is required for delivery
    if (!paymentMethod || !["cash_on_delivery", "upi"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Payment method is required (cash_on_delivery or upi)" });
    }

    // Calculate order total in rupees
    const orderTotal = order.items.reduce((sum, item) => {
      return sum + (item.price || 0) * item.quantity;
    }, 0);
    
    // Partner gets 15% commission (in rupees)
    const commission = orderTotal * 0.15;
    
    // Update partner's earnings and delivery count
    // First ensure the partner exists and initialize fields if needed
    const partner = await User.findById(req.user._id);
    if (!partner) {
      return res.status(404).json({ message: "Partner not found" });
    }

    // Initialize earnings and deliveriesCompleted if they don't exist
    const currentEarnings = partner.earnings || 0;
    const currentDeliveries = partner.deliveriesCompleted || 0;

    // Update partner's earnings and delivery count
    const updateResult = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          earnings: currentEarnings + commission,
          deliveriesCompleted: currentDeliveries + 1
        }
      },
      { new: true }
    );

    console.log(`Earnings updated for partner ${req.user._id}: +₹${commission.toFixed(2)}, Total: ₹${updateResult.earnings.toFixed(2)}`);

    // Update order with payment method
    order.paymentMethod = paymentMethod;
    if (paymentMethod === "upi" && upiId) {
      order.upiId = upiId;
    }
  }

  // Update order status
  order.status = status;
  await order.save();

  const updatedOrder = await Order.findById(order._id)
    .populate("store")
    .populate("user", "name email location")
    .populate("deliveryPartner", "name email");

  res.json(updatedOrder);
});

// Delivery partner: accept an order
router.patch("/:orderId/accept", authenticate, requireRole("delivery_partner"), async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.params.orderId,
    { deliveryPartner: req.user._id, status: "accepted" },
    { new: true }
  )
    .populate("store")
    .populate("user", "name email location")
    .populate("deliveryPartner", "name email location");

  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

// Delivery partner: reject an order (remove assignment)
router.patch("/:orderId/reject", authenticate, requireRole("delivery_partner"), async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    
    // Check if order is assigned to this partner
    const partnerId = order.deliveryPartner?._id || order.deliveryPartner;
    
    // If order is not assigned to this partner, they can't reject it
    if (!partnerId || partnerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only reject orders assigned to you" });
    }

    // Remove assignment and reset status to pending
    order.deliveryPartner = null;
    order.status = "pending";
    await order.save();

    // Return success message - order will disappear from partner's list
    res.json({ 
      message: "Order rejected successfully",
      order: {
        _id: order._id,
        status: order.status,
        deliveryPartner: null
      }
    });
  } catch (error) {
    console.error("Reject order error:", error);
    res.status(500).json({ message: "Failed to reject order", error: error.message });
  }
});

// Get lightweight tracking info for an order
router.get("/:orderId/tracking", authenticate, async (req, res) => {
  const order = await Order.findById(req.params.orderId)
    .populate("store")
    .populate("deliveryPartner", "name email location")
    .populate("user", "name email location");

  if (!order) return res.status(404).json({ message: "Order not found" });

  res.json({
    status: order.status,
    store: order.store,
    customerLocation: order.customerLocation,
    deliveryPartnerLocation: order.deliveryPartner?.location || null
  });
});

export default router;


