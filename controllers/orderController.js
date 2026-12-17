const OrderModel = require("../models/OrderModel");

const groupOrders = (rows, isAdmin = false) => {
  const grouped = {};

  for (const row of rows) {
    if (!grouped[row.order_id]) {
      grouped[row.order_id] = {
        id: row.order_id,
        ...(isAdmin ? { userId: row.user_id, username: row.username } : {}),
        date: row.order_date,
        status: row.status,
        totalAmount: 0,
        items: [],
      };
    }

    grouped[row.order_id].items.push({
      id: row.product_id,
      name: row.product_name,
      qty: row.quantity,
      price: Number(row.price),
    });

    grouped[row.order_id].totalAmount +=
      Number(row.price) * Number(row.quantity);
  }

  return Object.values(grouped);
};

const checkout = async (req, res) => {
  try {
    const result = await OrderModel.checkout(req.session.user.id);

    res.status(201).json({
      message: "Order placed successfully!",
      orderId: result.orderId,
      totalAmount: result.totalAmount,
    });
  } catch (err) {
    console.error("Checkout error:", err);

    res.status(err.status || 500).json({
      message:
        err.status === 400 ? err.message : "Unable to complete checkout.",
    });
  }
};

const getCustomerOrders = async (req, res) => {
  try {
    const rows = await OrderModel.getCustomerOrders(req.session.user.id);
    res.json(groupOrders(rows));
  } catch (err) {
    console.error("Order retrieval error:", err);
    res.status(500).json({ message: "Unable to retrieve orders." });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const result = await OrderModel.cancel(orderId, req.session.user.id);

    if (!result.affectedRows) {
      return res.status(400).json({
        message: "This order cannot be cancelled.",
      });
    }

    res.json({ message: "Order cancelled successfully." });
  } catch (err) {
    console.error("Order cancellation error:", err);
    res.status(500).json({ message: "Unable to cancel order." });
  }
};

const getAdminOrders = async (req, res) => {
  try {
    const rows = await OrderModel.getAllOrders();
    res.json(groupOrders(rows, true));
  } catch (err) {
    console.error("Admin order retrieval error:", err);
    res.status(500).json({ message: "Unable to retrieve orders." });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const allowedStatuses = [
      "Ordered",
      "Processing",
      "Shipped",
      "Delivered",
      "Completed",
      "Cancelled",
    ];

    const orderId = Number(req.params.orderId);
    const status = req.body.status;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status." });
    }

    const result = await OrderModel.updateStatus(orderId, status);

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({ message: "Order status updated successfully." });
  } catch (err) {
    console.error("Status update error:", err);
    res.status(500).json({ message: "Unable to update order status." });
  }
};

const deleteOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({ message: "Invalid order ID." });
    }

    const deleted = await OrderModel.deleteOrder(orderId);

    if (!deleted) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({ message: `Order #${orderId} deleted successfully.` });
  } catch (err) {
    console.error("Delete order error:", err);
    res.status(500).json({ message: "Unable to delete order." });
  }
};

const adminAccess = (req, res) => {
  res.json({ message: "Administrator access granted." });
};

module.exports = {
  checkout,
  getCustomerOrders,
  cancelOrder,
  getAdminOrders,
  updateOrderStatus,
  deleteOrder,
  adminAccess,
};
