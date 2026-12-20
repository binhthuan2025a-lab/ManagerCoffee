const modelIngredients = require("../models/ingredients.model")
exports.createIngredients = async (req, res) => {
    const data = req.body.data
    console.log(data)
    const successCreateIngredients = await modelIngredients.createIngredient(data)

    if (successCreateIngredients) {
        return res.status(200).json({
            success: true,
            message: "Cập nhật nguyên liệu thành công"
        })
    }
}