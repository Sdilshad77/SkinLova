import crypto from "crypto";

import razorpay from "../config/razorpay.js";
import Cart from "../models/Cart.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// ==========================================
// CREATE RAZORPAY ORDER
// POST /api/payment/create-order
// ==========================================

export const createRazorpayOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    // ------------------------------------------
    // GET USER CART
    // ------------------------------------------

    const cart = await Cart.findOne({
      user: userId,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // ------------------------------------------
    // CALCULATE TOTAL
    // ------------------------------------------

    let totalPrice = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return res.status(400).json({
          success: false,
          message: "Product not found",
        });
      }

      if (!product.isActive) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is no longer available`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} items available for ${product.name}`,
        });
      }

      const price =
        product.discountPrice &&
        product.discountPrice > 0
          ? product.discountPrice
          : product.price;

      totalPrice += price * item.quantity;
    }

    // ------------------------------------------
    // CONVERT RUPEES TO PAISE
    // ------------------------------------------

    const amount = Math.round(totalPrice * 100);

    // ------------------------------------------
    // CREATE RAZORPAY ORDER
    // ------------------------------------------

    const options = {
      amount,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const razorpayOrder =
      await razorpay.orders.create(options);

    return res.status(200).json({
      success: true,
      message: "Razorpay order created successfully",

      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
    });
  } catch (error) {
    console.error(
      "Create Razorpay Order Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to create Razorpay order",
    });
  }
};

// ==========================================
// VERIFY RAZORPAY PAYMENT
// + CREATE ONLINE ORDER
//
// POST /api/payment/verify
// ==========================================

export const verifyRazorpayPayment = async (
  req,
  res
) => {
  try {
    const userId = req.user._id;

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      shippingAddress,
    } = req.body;

    // ------------------------------------------
    // VALIDATE PAYMENT DETAILS
    // ------------------------------------------

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are required",
      });
    }

    // ------------------------------------------
    // VALIDATE SHIPPING ADDRESS
    // ------------------------------------------

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.address ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Complete shipping address is required",
      });
    }

    // ------------------------------------------
    // CHECK DUPLICATE PAYMENT
    // ------------------------------------------

    const existingOrder = await Order.findOne({
      paymentId: razorpay_payment_id,
    });

    if (existingOrder) {
      return res.status(400).json({
        success: false,
        message: "This payment has already been processed",
        order: existingOrder,
      });
    }

    // ------------------------------------------
    // VERIFY RAZORPAY SIGNATURE
    // ------------------------------------------

    const body =
      razorpay_order_id +
      "|" +
      razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(body)
      .digest("hex");

    if (
      expectedSignature !== razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    // ------------------------------------------
    // GET USER CART
    // ------------------------------------------

    const cart = await Cart.findOne({
      user: userId,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // ------------------------------------------
    // PREPARE ORDER PRODUCTS
    // ------------------------------------------

    const orderProducts = [];

    let totalPrice = 0;

    for (const item of cart.items) {
      if (!item.product) {
        continue;
      }

      const product = item.product;

      // Product active check
      if (!product.isActive) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is no longer available`,
        });
      }

      // Stock check
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Only ${product.stock} items available for ${product.name}`,
        });
      }

      const price =
        product.discountPrice &&
        product.discountPrice > 0
          ? product.discountPrice
          : product.price;

      totalPrice += price * item.quantity;

      orderProducts.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price,

        image:
          product.images &&
          product.images.length > 0
            ? product.images[0]
            : "",
      });
    }

    // ------------------------------------------
    // CREATE ONLINE ORDER
    // ------------------------------------------

    const order = await Order.create({
      user: userId,

      products: orderProducts,

      totalPrice,

      shippingAddress,

      paymentMethod: "ONLINE",

      paymentStatus: "paid",

      paymentId: razorpay_payment_id,

      status: "confirmed",
    });

    // ------------------------------------------
    // REDUCE STOCK
    // ------------------------------------------

    for (const item of cart.items) {
      if (!item.product) {
        continue;
      }

      await Product.findByIdAndUpdate(
        item.product._id,
        {
          $inc: {
            stock: -item.quantity,
          },
        }
      );
    }

    // ------------------------------------------
    // CLEAR CART
    // ------------------------------------------

    cart.items = [];

    await cart.save();

    // ------------------------------------------
    // POPULATE ORDER
    // ------------------------------------------

    const populatedOrder =
      await Order.findById(order._id)
        .populate("user", "name email")
        .populate("products.product");

    // ------------------------------------------
    // SUCCESS RESPONSE
    // ------------------------------------------

    return res.status(200).json({
      success: true,

      message:
        "Payment verified and order created successfully",

      payment: {
        razorpay_order_id,
        razorpay_payment_id,
      },

      order: populatedOrder,
    });
  } catch (error) {
    console.error(
      "Payment Verification Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};