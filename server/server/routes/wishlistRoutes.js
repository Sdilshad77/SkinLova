import express from "express";

import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  clearWishlist,
} from "../controllers/wishlistController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get wishlist
router.get("/", authMiddleware, getWishlist);

// Add product
router.post("/add", authMiddleware, addToWishlist);

// Remove product
router.delete("/remove/:productId", authMiddleware, removeFromWishlist);

// Clear wishlist
router.delete("/clear", authMiddleware, clearWishlist);

export default router;