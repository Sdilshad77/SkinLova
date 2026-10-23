import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// ======================================================
// GET ALL ORDERS
// GET /api/admin/orders
// ======================================================

export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    // Optional status filter
    if (status) {
      const allowedStatuses = [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status",
        });
      }

      filter.status = status;
    }

    const orders = await Order.find(filter)
      .populate("user", "name email")
      .populate("products.product")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get All Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch all orders",
    });
  }
};

// ======================================================
// GET SINGLE ORDER - ADMIN
// GET /api/admin/orders/:orderId
// ======================================================

export const getAdminSingleOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findById(orderId)
      .populate("user", "name email profileImage")
      .populate("products.product");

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
    console.error("Get Admin Single Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order",
    });
  }
};

// ======================================================
// UPDATE ORDER STATUS
// PUT /api/admin/orders/:orderId/status
// ======================================================

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    // ------------------------------------------
    // VALIDATE ORDER ID
    // ------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    // ------------------------------------------
    // VALIDATE STATUS
    // ------------------------------------------

    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid status. Allowed: pending, confirmed, processing, shipped, delivered",
      });
    }

    // ------------------------------------------
    // FIND ORDER
    // ------------------------------------------

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ------------------------------------------
    // CANCELLED ORDER
    // ------------------------------------------

    if (order.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled order status cannot be changed",
      });
    }

    // ------------------------------------------
    // DELIVERED ORDER
    // ------------------------------------------

    if (order.status === "delivered") {
      return res.status(400).json({
        success: false,
        message: "Delivered order status cannot be changed",
      });
    }

    // ------------------------------------------
    // UPDATE STATUS
    // ------------------------------------------

    order.status = status;

    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate("user", "name email")
      .populate("products.product");

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update Order Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update order status",
    });
  }
};

// ======================================================
// CANCEL ORDER - ADMIN
// PUT /api/admin/orders/:orderId/cancel
// ======================================================

export const adminCancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // ------------------------------------------
    // VALIDATE ORDER ID
    // ------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    // ------------------------------------------
    // FIND ORDER
    // ------------------------------------------

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ------------------------------------------
    // ALREADY CANCELLED
    // ------------------------------------------

    if (order.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Order is already cancelled",
      });
    }

    // ------------------------------------------
    // DELIVERED ORDER
    // ------------------------------------------

    if (order.status === "delivered") {
      return res.status(400).json({
        success: false,
        message: "Delivered order cannot be cancelled",
      });
    }

    // ------------------------------------------
    // SHIPPED ORDER
    // ------------------------------------------

    if (order.status === "shipped") {
      return res.status(400).json({
        success: false,
        message: "Shipped order cannot be cancelled",
      });
    }

    // ------------------------------------------
    // RESTORE PRODUCT STOCK
    // ------------------------------------------

    for (const item of order.products) {
      if (!item.product) {
        continue;
      }

      await Product.findByIdAndUpdate(item.product, {
        $inc: {
          stock: item.quantity,
        },
      });
    }

    // ------------------------------------------
    // CANCEL ORDER
    // ------------------------------------------

    order.status = "cancelled";

    // Paid order -> refunded
    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
    }

    await order.save();

    const cancelledOrder = await Order.findById(order._id)
      .populate("user", "name email")
      .populate("products.product");

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order: cancelledOrder,
    });
  } catch (error) {
    console.error("Admin Cancel Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order",
    });
  }
};