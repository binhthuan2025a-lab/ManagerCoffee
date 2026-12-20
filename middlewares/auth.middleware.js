const jwt = require("jsonwebtoken")


exports.checkAuth = async (req, res, next) => {

    const Token = req.cookies.accessToken

    if (!Token){
        return res.status(400).json({
            message: "Bạn Không thể sử dụng chức năng này"
        })
    }

    jwt.verify(Token, process.env.JWT_SECRET, (err, decodedUser) => {
        if(err){
            return res.status(400).json({
                message: "Token hết hạn hoặc không hợp lệ"
            })
        }

        req.user = decodedUser;

        next()
    })
    
}


exports.checkRole = (...allowRole) => {
    return (req, res, next) => {
        if(!req.user || !allowRole.includes(req.user.role)){
            return res.status(400).json({
                success: false,
                message: "Bạn không đủ quyền hạn để thực hiện chức năng này"
            })
        }
        next()
    }

}
