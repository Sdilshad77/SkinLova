import mongoose from "mongoose";
import Review from "../models/Review.js";

// ==========================================
// GET ALL REVIEWS - ADMIN
// GET /api/admin/reviews
// ==========================================

export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name email profileImage")
      .populate("product", "name brand images price discountPrice")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error("Admin Get Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch reviews",
    });
  }
};

// ==========================================
// DELETE REVIEW - ADMIN
// DELETE /api/admin/reviews/:reviewId
// ==========================================

export const deleteReviewByAdmin = async (req, res) => {
  try {
    const { reviewId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID",
      });
    }

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    await Review.findByIdAndDelete(reviewId);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully by admin",
    });
  } catch (error) {
    console.error("Admin Delete Review Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete review",
    });
  }
};

