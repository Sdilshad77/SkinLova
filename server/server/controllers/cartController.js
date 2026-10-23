import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// ==========================================
// HELPER: GET CART WITH POPULATED PRODUCTS
// ==========================================
const getPopulatedCart = async (cartId) => {
  return await Cart.findById(cartId).populate("items.product");
};

// ==========================================
// GET CART
// GET /api/cart
// ==========================================
export const getCart = async (req, res) => {
  try {
    // Auth middleware se user ID safely get karo
    const userId = req.user?._id || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    // Logged-in user ka cart find karo
    const cart = await Cart.findOne({
      user: userId,
    }).populate("items.product");

    // Agar cart exist nahi karta
    if (!cart) {
      return res.status(200).json({
        success: true,
        cart: {
          items: [],
          totalItems: 0,
          totalPrice: 0,
        },
      });
    }

    let totalItems = 0;
    let totalPrice = 0;

    const validItems = [];

    // Cart ke products calculate karo
    for (const item of cart.items) {
      // Product database se delete ho chuka hai
      if (!item.product) {
        continue;
      }

      const product = item.product;

      // Discount price available hai to wahi use karo
      const price =
        product.discountPrice && product.discountPrice > 0
          ? product.discountPrice
          : product.price;

      totalItems += item.quantity;
      totalPrice += price * item.quantity;

      validItems.push({
        product,
        quantity: item.quantity,
      });
    }

    return res.status(200).json({
      success: true,
      cart: {
        _id: cart._id,
        user: cart.user,
        items: validItems,
        totalItems,
        totalPrice,
      },
    });
  } catch (error) {
    console.error("Get Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch cart",
    });
  }
};

// ==========================================
// ADD TO CART
// POST /api/cart/add
// ==========================================
export const addToCart = async (req, res) => {
  try {
    const userId = req.user._id;

    const { productId, quantity = 1 } = req.body;

    // Product ID required
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    // Quantity validation
    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    // Find active product
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Stock check
    if (product.stock < parsedQuantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available`,
      });
    }

    // Find user's cart
    let cart = await Cart.findOne({
      user: userId,
    });

    // ==========================================
    // CART DOES NOT EXIST
    // ==========================================
    if (!cart) {
      cart = await Cart.create({
        user: userId,
        items: [
          {
            product: productId,
            quantity: parsedQuantity,
          },
        ],
      });
    }

    // ==========================================
    // CART ALREADY EXISTS
    // ==========================================
    else {
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productId.toString(),
      );

      // Product already in cart
      if (existingItem) {
        const newQuantity = existingItem.quantity + parsedQuantity;

        if (newQuantity > product.stock) {
          return res.status(400).json({
            success: false,
            message: `Only ${product.stock} items available`,
          });
        }

        existingItem.quantity = newQuantity;
      }

      // New product
      else {
        cart.items.push({
          product: productId,
          quantity: parsedQuantity,
        });
      }

      await cart.save();
    }

    // Populate product
    const updatedCart = await getPopulatedCart(cart._id);

    // Calculate totals
    let totalItems = 0;
    let totalPrice = 0;

    for (const item of updatedCart.items) {
      if (!item.product) continue;

      const price =
        item.product.discountPrice && item.product.discountPrice > 0
          ? item.product.discountPrice
          : item.product.price;

      totalItems += item.quantity;
      totalPrice += price * item.quantity;
    }

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart: {
        _id: updatedCart._id,
        items: updatedCart.items,
        totalItems,
        totalPrice,
      },
    });
  } catch (error) {
    console.error("Add To Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add product to cart",
    });
  }
};

// ==========================================
// UPDATE CART ITEM
// PUT /api/cart/update/:productId
// ==========================================
export const updateCartItem = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;
    const { quantity } = req.body;

    // ==========================================
    // VALIDATE PRODUCT ID
    // ==========================================
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    // ==========================================
    // VALIDATE QUANTITY
    // ==========================================
    const parsedQuantity = Number(quantity);

    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be at least 1",
      });
    }

    // ==========================================
    // FIND PRODUCT
    // ==========================================
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ==========================================
    // CHECK STOCK
    // ==========================================
    if (parsedQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} items available`,
      });
    }

    // ==========================================
    // FIND USER CART
    // ==========================================
    const cart = await Cart.findOne({
      user: userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found. Please add a product to cart first.",
      });
    }

    // ==========================================
    // FIND PRODUCT INSIDE CART
    // ==========================================
    const cartItem = cart.items.find(
      (item) => item.product.toString() === productId.toString(),
    );

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    // ==========================================
    // UPDATE QUANTITY
    // ==========================================
    cartItem.quantity = parsedQuantity;

    await cart.save();

    // ==========================================
    // GET UPDATED CART
    // ==========================================
    const updatedCart = await getPopulatedCart(cart._id);

    // ==========================================
    // CALCULATE TOTALS
    // ==========================================
    let totalItems = 0;
    let totalPrice = 0;

    for (const item of updatedCart.items) {
      if (!item.product) continue;

      const itemPrice =
        item.product.discountPrice && item.product.discountPrice > 0
          ? item.product.discountPrice
          : item.product.price;

      totalItems += item.quantity;
      totalPrice += itemPrice * item.quantity;
    }

    // ==========================================
    // RESPONSE
    // ==========================================
    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      cart: {
        _id: updatedCart._id,
        items: updatedCart.items,
        totalItems,
        totalPrice,
      },
    });
  } catch (error) {
    console.error("Update Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update cart",
    });
  }
};

// ==========================================
// REMOVE FROM CART
// DELETE /api/cart/remove/:productId
// ==========================================
export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    // Find user's cart
    const cart = await Cart.findOne({
      user: userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    // Check item
    const itemExists = cart.items.some(
      (item) => item.product.toString() === productId.toString(),
    );

    if (!itemExists) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    // Remove product
    cart.items = cart.items.filter(
      (item) => item.product.toString() !== productId.toString(),
    );

    await cart.save();

    // Get updated cart
    const updatedCart = await getPopulatedCart(cart._id);

    let totalItems = 0;
    let totalPrice = 0;

    for (const item of updatedCart.items) {
      if (!item.product) continue;

      const price =
        item.product.discountPrice && item.product.discountPrice > 0
          ? item.product.discountPrice
          : item.product.price;

      totalItems += item.quantity;
      totalPrice += price * item.quantity;
    }

    return res.status(200).json({
      success: true,
      message: "Product removed from cart",
      cart: {
        _id: updatedCart._id,
        items: updatedCart.items,
        totalItems,
        totalPrice,
      },
    });
  } catch (error) {
    console.error("Remove From Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove product from cart",
    });
  }
};

// ==========================================
// CLEAR CART
// DELETE /api/cart/clear
// ==========================================
export const clearCart = async (req, res) => {
  try {
    const userId = req.user._id;

    const cart = await Cart.findOne({
      user: userId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.items = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
      cart: {
        _id: cart._id,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      },
    });
  } catch (error) {
    console.error("Clear Cart Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to clear cart",
    });
  }
};
