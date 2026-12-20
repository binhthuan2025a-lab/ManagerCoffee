const orderModel = require("../models/order.model")
const jwt = require("jsonwebtoken")

exports.createOrder = async (req, res) => {
    const data  = req.body
    
    const successCreateOrder = await orderModel.createOder(data)


    if (!successCreateOrder){
        return res.json({
            success: false,
            message: "Tạo đơn hàng không thành công"
        })
    }
   
    return res.json({
        success: true,
        message: "Tạo đơn hàng thành công"
    })

}

exports.updateOrder = async (req, res) => {
    const { orderID, updateData } = req.body

    const updateOrder = await orderModel.updateOrder(orderID, updateData)
    if (updateOrder.success) {
        return res.status(200).json({
            success: true,
            message: updateOrder.message
        })
    } else {
        return res.status(400),json({
            success: false,
            message: updateOrder.message
        })
    }
    
}

exports.getOrder = async (req, res) => {
    const successGetOrder = await orderModel.getOrder()
    if (successGetOrder.success){
        return res.status(200).json({
            success: true,
            data: successGetOrder.data,
            message: "Lay du lieu don hang thanh cong"
        })
    } else {
        return res.status(400).json({
            success: false,
            message: successGetOrder.message
        })
    }

  
}