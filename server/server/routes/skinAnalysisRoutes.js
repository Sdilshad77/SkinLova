import express from "express";

import {
  analyzeSkin,
  getAnalysisHistory,
  getAnalysisById,
} from "../controllers/skinAnalysisController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();


// ==========================================
// Analyze Face
// POST /api/skin-analysis
// ==========================================

router.post(
  "/",
  authMiddleware,
  upload.single("faceImage"),
  analyzeSkin
);


// ==========================================
// Get User Analysis History
// GET /api/skin-analysis/history
// ==========================================

router.get(
  "/history",
  authMiddleware,
  getAnalysisHistory
);


// ==========================================
// Get Single Analysis
// GET /api/skin-analysis/:id
// ==========================================

router.get(
  "/:id",
  authMiddleware,
  getAnalysisById
);


export default router;