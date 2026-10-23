import express from "express";

import {
  createOrder,
  getMyOrders,
  getSingleOrder,
  cancelOrder,
} from "../controllers/orderController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// CREATE ORDER
// POST /api/orders
// ==========================================

router.post("/", authMiddleware, createOrder);

// ==========================================
// GET MY ORDERS
// GET /api/orders
// ==========================================

router.get("/", authMiddleware, getMyOrders);

// ==========================================
// GET SINGLE ORDER
// GET /api/orders/:orderId
// ==========================================

router.get("/:orderId", authMiddleware, getSingleOrder);

// ==========================================
// CANCEL ORDER
// PUT /api/orders/:orderId/cancel
// ==========================================

router.put(
  "/:orderId/cancel",
  authMiddleware,
  cancelOrder
);

export default router;