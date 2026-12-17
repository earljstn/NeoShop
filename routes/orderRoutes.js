const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const { requireCustomer, requireAdmin } = require("../middleware/auth");

router.post("/checkout", requireCustomer, orderController.checkout);
router.get("/orders", requireCustomer, orderController.getCustomerOrders);

router.patch(
  "/orders/:orderId/cancel",
  requireCustomer,
  orderController.cancelOrder,
);

router.get("/admin/orders", requireAdmin, orderController.getAdminOrders);

router.patch(
  "/admin/orders/:orderId/status",
  requireAdmin,
  orderController.updateOrderStatus,
);

router.delete(
  "/admin/orders/:orderId",
  requireAdmin,
  orderController.deleteOrder,
);

router.get("/admin", requireAdmin, orderController.adminAccess);

module.exports = router;
