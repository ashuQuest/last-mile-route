import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import Store from "../models/Store.js";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/last_mile_delivery";

const run = async () => {
  await mongoose.connect(MONGO_URI);
  console.log("MongoDB connected for seeding");

  await User.deleteMany({});
  await Store.deleteMany({});

  const passwordHash = await bcrypt.hash("password123", 10);

  const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    passwordHash,
    role: "admin"
  });

  const deliveryPartner = await User.create({
    name: "Delivery Partner",
    email: "partner@example.com",
    passwordHash,
    role: "delivery_partner",
    location: { lat: 31.3256, lng: 75.5792 }
  });

  const customer = await User.create({
    name: "Sample Customer",
    email: "customer@example.com",
    passwordHash,
    role: "customer",
    location: { lat: 31.2232, lng: 75.7617 }
  });

  // Create stores within 50km radius of 155, New Satnam Pura, Phagwara, 144402, Punjab, India
  // Center coordinates: 31.2232°N, 75.7617°E
  const stores = await Store.insertMany([
    // Phagwara area stores (within 5km)
    {
      name: "Phagwara Central Hub - New Satnam Pura",
      address: "155, New Satnam Pura, Phagwara, 144402, Punjab, India",
      coordinates: { lat: 31.2232, lng: 75.7617 }
    },
    {
      name: "Phagwara Main Market",
      address: "GT Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2250, lng: 75.7700 }
    },
    {
      name: "Phagwara Express Delivery",
      address: "Model Town, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2200, lng: 75.7600 }
    },
    {
      name: "Phagwara Warehouse",
      address: "Industrial Area, Phagwara, Punjab 144402, India",
      coordinates: { lat: 31.2300, lng: 75.7550 }
    },
    {
      name: "Phagwara North Store",
      address: "Railway Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2280, lng: 75.7680 }
    },
    {
      name: "Phagwara South Hub",
      address: "Jalandhar Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2150, lng: 75.7620 }
    },
    {
      name: "Phagwara East Express",
      address: "Hoshiarpur Road, Phagwara, Punjab 144402, India",
      coordinates: { lat: 31.2240, lng: 75.7750 }
    },
    {
      name: "Phagwara West Distribution",
      address: "Ludhiana Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2220, lng: 75.7500 }
    },
    {
      name: "Phagwara City Center",
      address: "Mall Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2260, lng: 75.7650 }
    },
    {
      name: "Phagwara Fast Delivery",
      address: "College Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2210, lng: 75.7670 }
    },
    {
      name: "Phagwara Main Market",
      address: "GT Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2250, lng: 75.7700 }
    },
    {
      name: "Phagwara Express Delivery",
      address: "Model Town, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2200, lng: 75.7600 }
    },
    {
      name: "Phagwara Warehouse",
      address: "Industrial Area, Phagwara, Punjab 144402, India",
      coordinates: { lat: 31.2300, lng: 75.7550 }
    },
    {
      name: "Phagwara North Store",
      address: "Railway Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2280, lng: 75.7680 }
    },
    {
      name: "Phagwara South Hub",
      address: "Jalandhar Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2150, lng: 75.7620 }
    },
    {
      name: "Phagwara East Express",
      address: "Hoshiarpur Road, Phagwara, Punjab 144402, India",
      coordinates: { lat: 31.2240, lng: 75.7750 }
    },
    {
      name: "Phagwara West Distribution",
      address: "Ludhiana Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2220, lng: 75.7500 }
    },
    {
      name: "Phagwara City Center",
      address: "Mall Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2260, lng: 75.7650 }
    },
    {
      name: "Phagwara Fast Delivery",
      address: "College Road, Phagwara, Punjab 144401, India",
      coordinates: { lat: 31.2210, lng: 75.7670 }
    },
    // Jalandhar area stores (near coordinates 31°19'32.0"N 75°34'45.0"E)
    {
      name: "Jalandhar Central Hub",
      address: "8HGH+6MF, GT Road, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3256, lng: 75.5792 }
    },
    {
      name: "Jalandhar Express Hub",
      address: "GT Road, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3260, lng: 75.5762 }
    },
    {
      name: "Jalandhar City Center",
      address: "Model Town, Jalandhar, Punjab 144003, India",
      coordinates: { lat: 31.3300, lng: 75.5750 }
    },
    {
      name: "Jalandhar North Store",
      address: "Nakodar Road, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3350, lng: 75.5800 }
    },
    {
      name: "Jalandhar South Distribution",
      address: "Phagwara Road, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3150, lng: 75.5780 }
    },
    {
      name: "Jalandhar East Express",
      address: "Hoshiarpur Road, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3250, lng: 75.5850 }
    },
    {
      name: "Jalandhar West Warehouse",
      address: "Ludhiana Road, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3260, lng: 75.5700 }
    },
    {
      name: "Jalandhar Railway Station Store",
      address: "Near Railway Station, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3200, lng: 75.5760 }
    },
    {
      name: "Jalandhar Bus Stand Hub",
      address: "Near Bus Stand, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3280, lng: 75.5770 }
    },
    {
      name: "Jalandhar Industrial Area",
      address: "Industrial Area, Jalandhar, Punjab 144004, India",
      coordinates: { lat: 31.3400, lng: 75.5820 }
    },
    // Nearby cities within 50km radius
    // Adampur (~10km)
    {
      name: "Adampur Express Hub",
      address: "GT Road, Adampur, Punjab 144102, India",
      coordinates: { lat: 31.2800, lng: 75.7200 }
    },
    {
      name: "Adampur Store",
      address: "Main Bazaar, Adampur, Punjab 144102, India",
      coordinates: { lat: 31.2750, lng: 75.7150 }
    },
    // Goraya (~15km)
    {
      name: "Goraya Distribution Center",
      address: "GT Road, Goraya, Punjab 144409, India",
      coordinates: { lat: 31.1500, lng: 75.7000 }
    },
    {
      name: "Goraya Express",
      address: "Main Road, Goraya, Punjab 144409, India",
      coordinates: { lat: 31.1450, lng: 75.7050 }
    },
    // Nurmahal (~15km)
    {
      name: "Nurmahal Store",
      address: "GT Road, Nurmahal, Punjab 144039, India",
      coordinates: { lat: 31.1000, lng: 75.6000 }
    },
    {
      name: "Nurmahal Hub",
      address: "Main Bazaar, Nurmahal, Punjab 144039, India",
      coordinates: { lat: 31.0950, lng: 75.5950 }
    },
    // Nakodar (~20km)
    {
      name: "Nakodar Distribution",
      address: "Main Bazaar, Nakodar, Punjab 144040, India",
      coordinates: { lat: 31.1250, lng: 75.4750 }
    },
    {
      name: "Nakodar Express",
      address: "GT Road, Nakodar, Punjab 144040, India",
      coordinates: { lat: 31.1300, lng: 75.4800 }
    },
    {
      name: "Nakodar Warehouse",
      address: "Industrial Area, Nakodar, Punjab 144040, India",
      coordinates: { lat: 31.1200, lng: 75.4700 }
    },
    // Kapurthala (~25km)
    {
      name: "Kapurthala Central Hub",
      address: "Sultanpur Road, Kapurthala, Punjab 144601, India",
      coordinates: { lat: 31.3801, lng: 75.3765 }
    },
    {
      name: "Kapurthala Store",
      address: "GT Road, Kapurthala, Punjab 144601, India",
      coordinates: { lat: 31.3850, lng: 75.3800 }
    },
    {
      name: "Kapurthala Express",
      address: "Jalandhar Road, Kapurthala, Punjab 144601, India",
      coordinates: { lat: 31.3750, lng: 75.3700 }
    },
    // Banga (~25km)
    {
      name: "Banga Distribution",
      address: "Main Road, Banga, Punjab 144505, India",
      coordinates: { lat: 31.2000, lng: 75.9500 }
    },
    {
      name: "Banga Express",
      address: "Hoshiarpur Road, Banga, Punjab 144505, India",
      coordinates: { lat: 31.1950, lng: 75.9450 }
    },
    // Kartarpur (~30km)
    {
      name: "Kartarpur Express",
      address: "Jalandhar Road, Kartarpur, Punjab 144801, India",
      coordinates: { lat: 31.4400, lng: 75.5000 }
    },
    {
      name: "Kartarpur Store",
      address: "Main Bazaar, Kartarpur, Punjab 144801, India",
      coordinates: { lat: 31.4350, lng: 75.4950 }
    },
    // Hoshiarpur (~40km)
    {
      name: "Hoshiarpur Central Hub",
      address: "GT Road, Hoshiarpur, Punjab 146001, India",
      coordinates: { lat: 31.5200, lng: 75.9100 }
    },
    {
      name: "Hoshiarpur Express",
      address: "Jalandhar Road, Hoshiarpur, Punjab 146001, India",
      coordinates: { lat: 31.5150, lng: 75.9050 }
    },
    {
      name: "Hoshiarpur Distribution",
      address: "Main Bazaar, Hoshiarpur, Punjab 146001, India",
      coordinates: { lat: 31.5250, lng: 75.9150 }
    },
    // Ludhiana area (~45km)
    {
      name: "Ludhiana South Express",
      address: "Ferozepur Road, Ludhiana, Punjab 141001, India",
      coordinates: { lat: 30.9000, lng: 75.8500 }
    },
    {
      name: "Ludhiana West Hub",
      address: "GT Road, Ludhiana, Punjab 141001, India",
      coordinates: { lat: 30.9100, lng: 75.8400 }
    },
    // Additional stores in Jalandhar area for better coverage
    {
      name: "Jalandhar Cantonment Store",
      address: "Cantonment Area, Jalandhar, Punjab 144005, India",
      coordinates: { lat: 31.3100, lng: 75.6000 }
    },
    {
      name: "Jalandhar Model Town Express",
      address: "Model Town Extension, Jalandhar, Punjab 144003, India",
      coordinates: { lat: 31.3350, lng: 75.5700 }
    },
    {
      name: "Jalandhar Adda Store",
      address: "Adda Hoshiarpur, Jalandhar, Punjab 144001, India",
      coordinates: { lat: 31.3000, lng: 75.5900 }
    }
  ]);

  console.log("Seed complete", { admin, deliveryPartner, customer, stores });
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});


