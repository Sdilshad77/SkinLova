import express from "express";

import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../controllers/paymentController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// CREATE RAZORPAY ORDER
// POST /api/payment/create-order
// ==========================================

router.post(
  "/create-order",
  authMiddleware,
  createRazorpayOrder
);

// ==========================================
// VERIFY PAYMENT + CREATE ORDER
// POST /api/payment/verify
// ==========================================

router.post(
  "/verify",
  authMiddleware,
  verifyRazorpayPayment
);

export default router;