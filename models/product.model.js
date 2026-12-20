const db = require("../config/db_sqlite3")
const logger = require("../config/logger");
const { param } = require("../server");

const runQuery = (sqlQuery, params = []) => {
    return new Promise((resolve, reject ) => {

        db.run(sqlQuery, params, (err) => {
            if (err){
                logger.error("loi khi them du lieu: ", err.message)
                reject(err)
                return
            }
            resolve(this)
        }); 

    })
}


exports.createProduct = async (data) => {
    const sqlQuery = `INSERT INTO products (category, product_name, price) VALUES (?, ?, ?)`

    for (const Item of data) {
        try {
            await runQuery(sqlQuery, [Item.category, Item.product_name, Item.price])
        } catch (error) {
            console.log(error)
            return false
        }
    }
    return true 
}

exports.PaginationProduct = (limit, offset) => {
    return new Promise((resolve, reject) => {
        const sqlQuery = `SELECT * FROM products
                    ORDER BY product_id ASC
                    LIMIT (?) OFFSET (?)`
        
        
        db.get("select count(*) as total from products", [], (err, result) => {
            if(err){
                logger.error(err.message)
                resolve(false)
            } else {
                db.all(sqlQuery, [limit, offset], (err, row) => {
                    if (err){
                        logger.error(err.message)
                        resolve(false)
                    } else {
                        logger.info("Lay du lieu thanh cong")
                        const totalPage = Math.ceil(result.total / limit)
                        resolve({
                            success: true,
                            data: row,
                            totalPage: totalPage
                        })
                    }
                })
            }
        })
    })
}

exports.searchProduct = (limit, offset, keySearch, categories) => {
    return new Promise((resolve, reject) => {
        let sqlQuery 
        let params
        let totalPage = 0
        const sqlQueryProductName = `
            WHERE product_name LIKE '%' || ? || '%'
        `
        if (categories && keySearch){
            const placeholder = categories.map(() => "?").join(",")

            sqlQuery = `select *,  COUNT(*) OVER() AS total from products` + sqlQueryProductName + `AND category IN (${placeholder})` + `LIMIT ? OFFSET ?`
            params = [keySearch, ...categories, limit, offset]
        } else if (keySearch){
            console.log("keySearch")
            sqlQuery = `select *,  COUNT(*) OVER() AS total from products` + sqlQueryProductName + `LIMIT ? OFFSET ?`
            params = [keySearch, limit, offset]
        } else if (categories){
            const placeholder = categories.map(() => "?").join(",")
            sqlQuery = `select *,  COUNT(*) OVER() AS total from products WHERE category IN (${placeholder}) LIMIT ? OFFSET ?`
            params = [...categories, limit, offset]
           
        }
        
        db.all(sqlQuery, params, (err, result) => {
            if(err){
                logger.error(err.message)
            } else {
                logger.info("lay du lieu thanh cong")
                if (result[0] !== undefined){
                    totalPage = Math.ceil(result[0].total / limit)
                } 
                resolve({
                    success: true,
                    data: result,
                    totalPage: totalPage

                })
            }
        })

        
    })
}

exports.getProduct = (data) => {
    return new Promise((resolve, reject ) => {
        let sqlQuery = 'select product_id, category, product_name, price from products'

        if(data.length > 0){
            const placeholder = data.map(() => "?").join(",")
            sqlQuery = `select product_id, category, product_name, price from products where product_id IN (${placeholder})`
        } 
    

        db.all(sqlQuery, data, (err, row) => {
            if (err){
                logger.error("loi khi them du lieu: ", err.message)
                resolve(false)
            } else {
                logger.info("Lấy dữ liệu sản phẩm thành công")
                resolve({
                    success: true,
                    data: row
                })
            }
        }); 
    });
}


