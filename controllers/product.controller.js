const productModel = require("../models/product.model")
const { search } = require("../server")

exports.createProduct = async (req, res) => {
    const data = req.body.data

    const successCreateProduct = await productModel.createProduct(data)
   
    if (successCreateProduct) {
        return res.json({
            success: true,
            message: "Nhập sản phẩm thành công"
        })
    } else {
        return res.json({
            success: false,
            message: "Nhập sản phẩm không thành công"
        })
    }
}


exports.getProduct = async (req, res) => {
    const IdProduct = req.query.id

    let { page, limit, keySearch } = req.query

    let categories = req.query["categories[]"]

    if (!Array.isArray(categories) && categories !== undefined){
        categories = Array(categories)
    }

  
    if (page !== undefined && limit != undefined) {

        page = Math.max(1, parseInt(page) || 1)

        limit = Math.min(
            10,
            Math.max(1, parseInt(limit) || 10)
        )

        const offset = (page - 1) * limit
      
        if(keySearch || categories){
            const successGetProduct = await productModel.searchProduct(limit, offset, keySearch, categories)
            const Data = successGetProduct.data
           
            return res.json({
            success: true,
            data: Data,
                pagination: {
                    totalPages: successGetProduct.totalPage,
                    currentPage: page
                }
            })
        }

        const successGetProduct = await productModel.PaginationProduct(limit, offset)

        const Data = successGetProduct.data


        return res.json({
            success: true,
            data: Data,
            pagination: {
                totalPages: successGetProduct.totalPage,
                currentPage: page
            }
        })

    }

    let idArray = [];
    
    if (IdProduct !== undefined){
        idArray = Array.isArray(IdProduct)
            ? IdProduct.map(Id => Number(Id.trim()))
            : [Number(IdProduct)]
    } 

    const successGetProduct = await productModel.getProduct(idArray)

    const Data = successGetProduct.data
    if (Data) {
        return res.json({
            success: true,
            data: Data,
            message: "Lấy sản phẩm thành công"
        })
    }
    
}

