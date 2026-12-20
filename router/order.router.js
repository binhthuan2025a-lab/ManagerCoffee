const express = require("express")
const router = express.Router()
const authMiddleware = require("../middlewares/auth.middleware")
const orderController = require("../controllers/order.controller")

router.post("/orders", orderController.createOrder)
router.get("/orders", authMiddleware.checkAuth, authMiddleware.checkRole("NV", "admin"), orderController.getOrder)
router.patch("/orders", authMiddleware.checkAuth, authMiddleware.checkRole("NV", "admin"), orderController.updateOrder)

module.exports = router