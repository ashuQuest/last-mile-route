import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    lat: { type: Number },
    lng: { type: Number }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "delivery_partner", "admin"],
      default: "customer"
    },
    location: locationSchema,
    earnings: { type: Number, default: 0 }, // Total earning d partners
    deliveriesCompleted: { type: Number, default: 0 } // Count of comp deliv
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);


