import express from "express";

import {
  getAllOrders,
  getAdminSingleOrder,
  updateOrderStatus,
  adminCancelOrder,
} from "../controllers/adminOrderController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// ======================================================
// GET ALL ORDERS
// GET /api/admin/orders
// ======================================================

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllOrders
);

// ======================================================
// GET SINGLE ORDER
// GET /api/admin/orders/:orderId
// ======================================================

router.get(
  "/:orderId",
  authMiddleware,
  adminMiddleware,
  getAdminSingleOrder
);

// ======================================================
// UPDATE ORDER STATUS
// PUT /api/admin/orders/:orderId/status
// ======================================================

router.put(
  "/:orderId/status",
  authMiddleware,
  adminMiddleware,
  updateOrderStatus
);

// ======================================================
// CANCEL ORDER
// PUT /api/admin/orders/:orderId/cancel
// ======================================================

router.put(
  "/:orderId/cancel",
  authMiddleware,
  adminMiddleware,
  adminCancelOrder
);

export default router;