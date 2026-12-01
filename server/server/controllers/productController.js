import Product from "../models/Product.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import SkinAnalysis from "../models/SkinAnalysis.js";

// ==========================================
// Create Product
// ==========================================

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      description,
      category,
      price,
      discountPrice,
      stock,
      skinTypes,
      concerns,
      ingredients,
      suitableFor,
    } = req.body;

    if (
      !name ||
      !brand ||
      !description ||
      !category ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, brand, description, category and price are required",
      });
    }

    let parsedSkinTypes = [];
    let parsedConcerns = [];
    let parsedIngredients = [];

    try {
      parsedSkinTypes = typeof skinTypes === "string" ? JSON.parse(skinTypes) : skinTypes || [];
    } catch {
      parsedSkinTypes = [];
    }

    try {
      parsedConcerns = typeof concerns === "string" ? JSON.parse(concerns) : concerns || [];
    } catch {
      parsedConcerns = [];
    }

    try {
      parsedIngredients = typeof ingredients === "string" ? JSON.parse(ingredients) : ingredients || [];
    } catch {
      parsedIngredients = [];
    }

    let imageUrls = [];

    // Upload images to Cloudinary
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map((file) =>
        uploadToCloudinary(file.buffer)
      );

      const uploadResults = await Promise.all(uploadPromises);

      imageUrls = uploadResults.map(
        (result) => result.secure_url
      );
    }

    const product = await Product.create({
      name,
      brand,
      description,
      category,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      stock: Number(stock),
      images: imageUrls,
      skinTypes: parsedSkinTypes,
      concerns: parsedConcerns,
      ingredients: parsedIngredients,
      suitableFor,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ==========================================
// Get All Products
// Search + Filter + Price + Sort
// ==========================================

export const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      skinType,
      concern,
      minPrice,
      maxPrice,
      sort,
    } = req.query;

    // ==========================================
    // Base Filter
    // ==========================================

    const filter = {
      isActive: true,
    };

    // ==========================================
    // Search
    // ==========================================

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        {
          name: {
            $regex: escaped,
            $options: "i",
          },
        },
        {
          brand: {
            $regex: escaped,
            $options: "i",
          },
        },
        {
          description: {
            $regex: escaped,
            $options: "i",
          },
        },
      ];
    }

    // ==========================================
    // Category Filter
    // ==========================================

    if (category) {
      filter.category = category;
    }

    // ==========================================
    // Skin Type Filter
    // ==========================================

    if (skinType) {
      filter.skinTypes = skinType;
    }

    // ==========================================
    // Concern Filter
    // ==========================================

    if (concern) {
      filter.concerns = concern;
    }

    // ==========================================
    // Price Filter
    // ==========================================

    if (minPrice || maxPrice) {
      filter.price = {};

      if (minPrice) {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // ==========================================
    // Sorting
    // ==========================================

    let sortOption = {
      createdAt: -1,
    };

    if (sort === "price-low") {
      sortOption = {
        price: 1,
      };
    }

    if (sort === "price-high") {
      sortOption = {
        price: -1,
      };
    }

    if (sort === "newest") {
      sortOption = {
        createdAt: -1,
      };
    }

    if (sort === "oldest") {
      sortOption = {
        createdAt: 1,
      };
    }

    // ==========================================
    // Find Products
    // ==========================================

    const products = await Product.find(filter).sort(sortOption);

    // ==========================================
    // Response
    // ==========================================

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get Products Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ==========================================
// Get Single Product
// ==========================================

export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ==========================================
// Update Product
// ==========================================

export const updateProduct = async (req, res) => {
  try {
    const {
      name,
      brand,
      description,
      category,
      price,
      discountPrice,
      stock,
      skinTypes,
      concerns,
      ingredients,
      suitableFor,
      isActive,
    } = req.body;

    // Support both JSON bodies and multipart form data (admin image upload).
    const parseMaybeArray = (value) => {
      if (Array.isArray(value)) return value;
      if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return [];
        try {
          const parsed = JSON.parse(trimmed);
          return Array.isArray(parsed) ? parsed : parsed;
        } catch {
          return trimmed.split(",").map((s) => s.trim()).filter(Boolean);
        }
      }
      return value;
    };

    const update = {};
    if (name !== undefined) update.name = name;
    if (brand !== undefined) update.brand = brand;
    if (description !== undefined) update.description = description;
    if (category !== undefined) update.category = category;
    if (price !== undefined) update.price = Number(price);
    if (discountPrice !== undefined) update.discountPrice = discountPrice ? Number(discountPrice) : null;
    if (stock !== undefined) update.stock = Number(stock);
    if (skinTypes !== undefined) update.skinTypes = parseMaybeArray(skinTypes);
    if (concerns !== undefined) update.concerns = parseMaybeArray(concerns);
    if (ingredients !== undefined) update.ingredients = parseMaybeArray(ingredients);
    if (suitableFor !== undefined) update.suitableFor = suitableFor;
    if (isActive !== undefined) update.isActive = isActive === true || isActive === "true";

    // New images uploaded to Cloudinary replace the existing gallery.
    if (req.files && req.files.length > 0) {
      const uploadResults = await Promise.all(
        req.files.map((file) => uploadToCloudinary(file.buffer))
      );
      update.images = uploadResults.map((result) => result.secure_url);
    } else if (req.body.images !== undefined) {
      update.images = parseMaybeArray(req.body.images);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      update,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ==========================================
// Delete Product
// ==========================================

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete Product Error:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// ==========================================
// Get Recommended Products
// ==========================================

export const getRecommendedProducts = async (req, res) => {
  try {
    const { analysisId } = req.params;

    // Find analysis belonging to logged-in user
    const analysis = await SkinAnalysis.findOne({
      _id: analysisId,
      user: req.user._id,
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: "Skin analysis not found",
      });
    }

    // Get active products with stock
    const products = await Product.find({
      isActive: true,
      stock: { $gt: 0 },
    });

    const skinType = analysis.skinType;
    const concerns = analysis.visibleConcerns || [];

    // Calculate product matching score
    const recommendedProducts = products
      .map((product) => {
        let score = 0;
        const reasons = [];

        // -----------------------------
        // Skin Type Match
        // -----------------------------

        if (
          Array.isArray(product.skinTypes) &&
          product.skinTypes.includes(skinType)
        ) {
          score += 50;

          reasons.push(
            `Suitable for ${skinType} skin`
          );
        }

        // -----------------------------
        // Concern Match
        // -----------------------------

        const matchingConcerns = Array.isArray(
          product.concerns
        )
          ? product.concerns.filter((concern) =>
              concerns.includes(concern)
            )
          : [];

        if (matchingConcerns.length > 0) {
          score += matchingConcerns.length * 20;

          reasons.push(
            `Helps with ${matchingConcerns.join(", ")}`
          );
        }

        return {
          product,
          score,
          reasons,
        };
      })

      // Only products with a match
      .filter((item) => item.score > 0)

      // Highest match first
      .sort((a, b) => b.score - a.score);

    res.status(200).json({
      success: true,

      analysis: {
        id: analysis._id,
        skinType: analysis.skinType,
        visibleConcerns: analysis.visibleConcerns,
        skinHealthScore: analysis.skinHealthScore,
      },

      count: recommendedProducts.length,

      products: recommendedProducts,
    });
  } catch (error) {
    console.error(
      "Recommended Products Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Unable to get recommended products",
    });
  }
};