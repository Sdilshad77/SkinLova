import express from "express";

import {
  getAllReviews,
  deleteReviewByAdmin,
} from "../controllers/adminReviewController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// ==========================================
// GET ALL REVIEWS - ADMIN
// GET /api/admin/reviews
// ==========================================

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getAllReviews
);

// ==========================================
// DELETE ANY REVIEW - ADMIN
// DELETE /api/admin/reviews/:reviewId
// ==========================================

router.delete(
  "/:reviewId",
  authMiddleware,
  adminMiddleware,
  deleteReviewByAdmin
);

export default router;
