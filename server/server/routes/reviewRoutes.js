import express from "express";

import {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
} from "../controllers/reviewController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ==========================================
// CREATE REVIEW
// POST /api/reviews/:productId
// ==========================================
router.post(
  "/:productId",
  authMiddleware,
  createReview
);

// ==========================================
// GET PRODUCT REVIEWS
// GET /api/reviews/product/:productId
// ==========================================
router.get(
  "/product/:productId",
  getProductReviews
);

// ==========================================
// UPDATE REVIEW
// PUT /api/reviews/:reviewId
// ==========================================
router.put(
  "/:reviewId",
  authMiddleware,
  updateReview
);

// ==========================================
// DELETE REVIEW
// DELETE /api/reviews/:reviewId
// ==========================================
router.delete(
  "/:reviewId",
  authMiddleware,
  deleteReview
);

export default router;

