import { analyzeSkinWithAI } from "../services/geminiService.js";
import SkinAnalysis from "../models/SkinAnalysis.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

export const analyzeSkin = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Face image is required",
      });
    }

    // 1. Upload face image to Cloudinary
    const cloudinaryResult = await uploadToCloudinary(
      req.file.buffer,
      "skinlova/face-analysis"
    );

    // 2. Analyze image using Gemini AI
    const result = await analyzeSkinWithAI(
      req.file.buffer,
      req.file.mimetype
    );

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    // 3. Save AI analysis + Cloudinary image URL
    const analysis = await SkinAnalysis.create({
      user: req.user._id,

      imageUrl: cloudinaryResult.secure_url,

      // Skin analysis
      skinType: result.skinType,

      visibleConcerns: result.visibleConcerns,

      skinHealthScore: result.skinHealthScore,

      observations: result.observations,

      recommendations: result.recommendations,

      routine: result.routine,

      confidence: result.confidence,

      // Face analysis
      faceShape: result.faceShape,

      overallFaceScore: result.overallFaceScore,

      // Facial features
      features: {
        eyes: {
          score: result.features?.eyes?.score || 0,
          observation: result.features?.eyes?.observation || "",
        },

        nose: {
          score: result.features?.nose?.score || 0,
          observation: result.features?.nose?.observation || "",
        },

        jawline: {
          score: result.features?.jawline?.score || 0,
          observation: result.features?.jawline?.observation || "",
        },

        skin: {
          score: result.features?.skin?.score || 0,
          observation: result.features?.skin?.observation || "",
        },
      },
    });

    // 4. Send response
    res.status(201).json({
      success: true,
      message: "Skin analysis completed successfully",
      analysis,
    });
  } catch (error) {
    console.error("========== SKIN ANALYSIS ERROR ==========");
    console.error("Error:", error);
    console.error("Message:", error.message);
    console.error("Stack:", error.stack);
    console.error("==========================================");

    res.status(500).json({
      success: false,
      message: "Unable to analyze skin",
    });
  }
};

// Get logged-in user's analysis history
export const getAnalysisHistory = async (req, res) => {
  try {
    const analyses = await SkinAnalysis.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .select(
        "imageUrl skinType visibleConcerns skinHealthScore confidence faceShape overallFaceScore createdAt"
      );

    res.status(200).json({
      success: true,
      count: analyses.length,
      analyses,
    });
  } catch (error) {
    console.error("Get Analysis History Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch analysis history",
    });
  }
};


// Get single analysis
export const getAnalysisById = async (req, res) => {
  try {
    const analysis = await SkinAnalysis.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Analysis not found",
      });
    }

    res.status(200).json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error("Get Analysis Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch analysis",
    });
  }
};