import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, default: 0 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    items: [orderItemSchema],
    status: {
      type: String,
      enum: ["pending", "accepted", "picked", "out_for_delivery", "delivered", "cancelled"],
      default: "pending"
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // Alias for user
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    customerLocation: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    paymentMethod: {
      type: String,
      enum: ["cash_on_delivery", "upi"],
      default: "cash_on_delivery"
    },
    upiId: { type: String },
    review: {
      rating: { type: Number, min: 1, max: 5 },
      comment: { type: String },
      reviewedAt: { type: Date }
    }
  },
  { timestamps: true }
);

// Set customer to user if not provided
orderSchema.pre("save", function (next) {
  if (!this.customer) {
    this.customer = this.user;
  }
  next();
});

export default mongoose.model("Order", orderSchema);


