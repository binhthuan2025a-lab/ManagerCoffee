const express = require("express")
const router = express.Router()
const authMiddleware = require("../middlewares/auth.middleware")
const controllerIngredients = require("../controllers/ingredients.controller")
router.post("/ingredients", authMiddleware.checkAuth, authMiddleware.checkRole("TK"), controllerIngredients.createIngredients)


module.exports = router