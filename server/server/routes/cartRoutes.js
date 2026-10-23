import express from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// GET LOGGED-IN USER CART
// GET /api/cart
// ==========================================
router.get("/", authMiddleware, getCart);

// ==========================================
// ADD PRODUCT TO CART
// POST /api/cart/add
// ==========================================
router.post("/add", authMiddleware, addToCart);

// ==========================================
// UPDATE CART ITEM QUANTITY
// PUT /api/cart/update/:productId
// ==========================================
router.put(
  "/update/:productId",
  authMiddleware,
  updateCartItem
);

// ==========================================
// REMOVE PRODUCT FROM CART
// DELETE /api/cart/remove/:productId
// ==========================================
router.delete(
  "/remove/:productId",
  authMiddleware,
  removeFromCart
);

// ==========================================
// CLEAR CART
// DELETE /api/cart/clear
// ==========================================
router.delete(
  "/clear",
  authMiddleware,
  clearCart
);

export default router;