import mongoose from "mongoose";

const skinAnalysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    imageUrl: {
      type: String,
      default: "",
    },

    skinType: {
      type: String,
      enum: [
        "oily",
        "dry",
        "combination",
        "normal",
        "sensitive",
      ],
      required: true,
    },

    visibleConcerns: [
      {
        type: String,
        enum: [
          "acne",
          "dark-spots",
          "pigmentation",
          "dryness",
          "oiliness",
          "blackheads",
          "whiteheads",
          "fine-lines",
          "wrinkles",
          "dullness",
          "redness",
          "large-pores",
          "uneven-skin-tone",
        ],
      },
    ],

    skinHealthScore: {
      type: Number,
      min: 0,
      max: 100,
    },

    observations: [
      {
        type: String,
      },
    ],

    recommendations: [
      {
        type: String,
      },
    ],

    routine: {
      morning: [
        {
          type: String,
        },
      ],

      evening: [
        {
          type: String,
        },
      ],
    },

    confidence: {
      type: Number,
      min: 0,
      max: 100,
    },

    // Face shape
    faceShape: {
      type: String,
      enum: [
        "oval",
        "round",
        "square",
        "heart",
        "oblong",
        "diamond",
        "unclear",
        "",
      ],
      default: "",
    },

    // Overall visual feature score
    overallFaceScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    // Facial feature analysis
    features: {
      eyes: {
        score: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },

        observation: {
          type: String,
          default: "",
        },
      },

      nose: {
        score: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },

        observation: {
          type: String,
          default: "",
        },
      },

      jawline: {
        score: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },

        observation: {
          type: String,
          default: "",
        },
      },

      skin: {
        score: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },

        observation: {
          type: String,
          default: "",
        },
      },
    },
  },
  {
    timestamps: true,
  }
);

const SkinAnalysis = mongoose.model(
  "SkinAnalysis",
  skinAnalysisSchema
);

export default SkinAnalysis;