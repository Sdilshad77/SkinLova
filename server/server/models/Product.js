import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    // Product Name
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Brand
    brand: {
      type: String,
      required: true,
      trim: true,
    },

    // Description
    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Category
    category: {
      type: String,
      enum: [
        "cleanser",
        "moisturizer",
        "serum",
        "sunscreen",
        "toner",
        "face-mask",
        "eye-care",
        "lip-care",
        "other",
      ],
      required: true,
    },

    // Original Price
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Selling / Discount Price
    discountPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    // Available Stock
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    // Cloudinary Images
    images: [
      {
        type: String,
      },
    ],

    // Skin Types
    skinTypes: [
      {
        type: String,
        enum: [
          "oily",
          "dry",
          "combination",
          "normal",
          "sensitive",
        ],
      },
    ],

    // Skin Concerns
    concerns: [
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
          "wrinkles",
          "fine-lines",
          "dullness",
          "redness",
          "large-pores",
          "uneven-skin-tone",
        ],
      },
    ],

    // Product Ingredients
    ingredients: [
      {
        type: String,
        trim: true,
      },
    ],

    // Suitable For
    suitableFor: {
      type: String,
      default: "",
      trim: true,
    },

    // Product Status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;