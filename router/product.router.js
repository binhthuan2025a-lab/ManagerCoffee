const express = require("express")
const router = express.Router()
const authMiddleware = require("../middlewares/auth.middleware")
const productController = require("../controllers/product.controller")

router.post("/products", authMiddleware.checkAuth, authMiddleware.checkRole("admin", "TK"), productController.createProduct)
router.get("/products", productController.getProduct)
module.exports = router