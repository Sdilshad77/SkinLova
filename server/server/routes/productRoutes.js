import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getRecommendedProducts,
} from "../controllers/productController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();


// ==========================================
// Public Routes
// ==========================================

// Recommended products
// GET /api/products/recommended/:analysisId
router.get(
  "/recommended/:analysisId",
  authMiddleware,
  getRecommendedProducts
);

// Get all products
// GET /api/products
router.get("/", getProducts);

// Get single product
// GET /api/products/:id
router.get("/:id", getProductById);


// ==========================================
// Admin Routes
// ==========================================

// Create product
// POST /api/products
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.array("images", 5),
  createProduct
);

// Update product
// PUT /api/products/:id
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.array("images", 5),
  updateProduct
);

// Delete product
// DELETE /api/products/:id
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteProduct
);


export default router;