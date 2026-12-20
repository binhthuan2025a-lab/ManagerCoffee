const express = require("express")
const router = express.Router()
const userController = require("../controllers/user.controller")
const authMiddleware = require("../middlewares/auth.middleware")



router.get("/auth/me", authMiddleware.checkAuth, (req, res) => {
    return res.status(200).json({
        data: req.user
    })
})

router.get("/auth/users", authMiddleware.checkAuth, authMiddleware.checkRole("admin"), userController.getListUser)


router.post("/auth/register", authMiddleware.checkAuth, authMiddleware.checkRole("admin"), userController.createUser)
router.post("/auth/login", userController.loginUser)
router.post("/auth/changepassword", authMiddleware.checkAuth, userController.changePassword)
router.post("/auth/logout", authMiddleware.checkAuth, (req, res) => {
    res.clearCookie("accessToken", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/"
    })
    return res.status(200).json({
        message: "Đăng xuất thành công"
    })
})
module.exports = router