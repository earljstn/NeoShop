const express = require("express");
const router = express.Router();

const cartController = require("../controllers/cartController");
const { requireCustomer } = require("../middleware/auth");

router.get("/", requireCustomer, cartController.getCart);
router.post("/", requireCustomer, cartController.addToCart);
router.patch("/:productId", requireCustomer, cartController.updateCart);
router.delete("/:productId", requireCustomer, cartController.removeFromCart);

module.exports = router;
