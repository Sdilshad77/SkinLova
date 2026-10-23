import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

// ==========================================
// CREATE ORDER
// POST /api/orders
// ==========================================

export const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;

    const {
      shippingAddress,
      paymentMethod = "COD",
    } = req.body;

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
        message: "Complete shipping address is required",
      });
    }

    // ------------------------------------------
    // ONLY COD ALLOWED HERE
    // ------------------------------------------

    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message:
          "Online payment must be completed through payment API",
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

      // Discount price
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
    // CREATE COD ORDER
    // ------------------------------------------

    const order = await Order.create({
      user: userId,

      products: orderProducts,

      totalPrice,

      shippingAddress,

      paymentMethod: "COD",

      paymentStatus: "pending",

      paymentId: "",

      status: "pending",
    });

    // ------------------------------------------
    // REDUCE PRODUCT STOCK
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

    const populatedOrder = await Order.findById(
      order._id
    )
      .populate("user", "name email")
      .populate("products.product");

    // ------------------------------------------
    // RESPONSE
    // ------------------------------------------

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: populatedOrder,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create order",
    });
  }
};

// ==========================================
// GET MY ORDERS
// GET /api/orders
// ==========================================

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    })
      .populate("products.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get My Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders",
    });
  }
};

// ==========================================
// GET SINGLE ORDER
// GET /api/orders/:orderId
// ==========================================

export const getSingleOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    })
      .populate("products.product")
      .populate("user", "name email");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get Single Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order",
    });
  }
};

// ==========================================
// CANCEL ORDER
// PUT /api/orders/:orderId/cancel
// ==========================================

export const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ------------------------------------------
    // CHECK ORDER STATUS
    // ------------------------------------------

    if (order.status === "delivered") {
      return res.status(400).json({
        success: false,
        message: "Delivered order cannot be cancelled",
      });
    }

    if (order.status === "shipped") {
      return res.status(400).json({
        success: false,
        message: "Shipped order cannot be cancelled",
      });
    }

    if (order.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Order is already cancelled",
      });
    }

    // ------------------------------------------
    // RESTORE STOCK
    // ------------------------------------------

    for (const item of order.products) {
      await Product.findByIdAndUpdate(
        item.product,
        {
          $inc: {
            stock: item.quantity,
          },
        }
      );
    }

    // ------------------------------------------
    // CANCEL ORDER
    // ------------------------------------------

    order.status = "cancelled";

    // Paid online order
    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order",
    });
  }
};