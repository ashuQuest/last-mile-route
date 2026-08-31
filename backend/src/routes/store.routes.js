import express from "express";
import Store from "../models/Store.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Helper function to calculate distance in km
const distanceKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Public: list all stores (optionally filter by distance from coordinates)
router.get("/", async (req, res) => {
  try {
    const { lat, lng, maxDistance = 50, radius } = req.query; // Support both maxDistance and radius, default 50km
    
    let stores = await Store.find();
    
    if (stores.length === 0) {
      return res.json([]); // Return empty array if no stores
    }
    
    // If coordinates provided, filter stores within maxDistance/radius
    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      const maxDist = parseFloat(radius || maxDistance || 50); // Use radius if provided, else maxDistance, else 50km
      
      // Calculate distance for all stores
      const storesWithDistance = stores.map((store) => {
        const dist = distanceKm(
          userLat,
          userLng,
          store.coordinates.lat,
          store.coordinates.lng
        );
        return {
          ...store.toObject(),
          distance: dist
        };
      });
      
      // Filter by distance and sort
      const filteredStores = storesWithDistance
        .filter((store) => store.distance <= maxDist)
        .sort((a, b) => a.distance - b.distance);
      
      // If no stores within radius, return nearest 5 stores anyway
      if (filteredStores.length === 0) {
        const nearestStores = storesWithDistance
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 5); // Return nearest 5 stores
        return res.json(nearestStores);
      }
      
      return res.json(filteredStores);
    }
    
    // No coordinates provided, return all stores
    res.json(stores);
  } catch (error) {
    console.error("Error fetching stores:", error);
    res.status(500).json({ message: "Failed to fetch stores" });
  }
});

// Admin: create store
router.post("/", authenticate, requireRole("admin"), async (req, res) => {
  const { name, address, coordinates } = req.body;
  if (!name || !coordinates?.lat || !coordinates?.lng) {
    return res.status(400).json({ message: "name and coordinates.lat/lng are required" });
  }

  const store = await Store.create({ name, address, coordinates });
  res.status(201).json(store);
});

// Admin: update store
router.put("/:id", authenticate, requireRole("admin"), async (req, res) => {
  const store = await Store.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!store) return res.status(404).json({ message: "Store not found" });
  res.json(store);
});

// Admin: delete store
router.delete("/:id", authenticate, requireRole("admin"), async (req, res) => {
  const store = await Store.findByIdAndDelete(req.params.id);
  if (!store) return res.status(404).json({ message: "Store not found" });
  res.json({ message: "Store deleted" });
});

export default router;


