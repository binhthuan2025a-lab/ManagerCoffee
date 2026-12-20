const db = require("../config/db_sqlite3")
const logger = require("../config/logger")


const runQuery = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
            if (err) return reject(err);

            resolve({
                lastID: this.lastID,
                changes: this.changes
            });
        });
    });
};

exports.createOder = async (data) => {
    try {
        await runQuery("BEGIN TRANSACTION")
        const orderSql = `
            INSERT INTO orders
            (total_amount, employee_id, status, created_at)
            VALUES (?, ?, ?, datetime('now'))
        `;

        const orderResult = await runQuery(orderSql, data.order);
        
        const newOrderID = orderResult.lastID;

        const detailSql = `
            INSERT INTO order_details
            (order_id, product_id, quantity, unit_price, note)
            VALUES (?, ?, ?, ?, ?)
        `;
        for (const item of data.order_detail) {
            await runQuery(detailSql, [
                newOrderID,
                item.product_id,
                item.quantity,
                item.unit_price,
                item.note
            ]);
        }

        await runQuery("COMMIT");
        return true;


    } catch(err) {
        await runQuery("ROLLBACK");
        logger.error(err.message);
        return false;
    }
};



exports.updateOrder = (orderID, updateData) => {
    return new Promise((resolve, reject) => {
        const result = Object.entries(updateData)
                        .filter(([key, value]) => key !== "order_detail_items")
                        .map(([key, value]) => {
                            
                            if (typeof(value) === "string"){
                                return `SET ${key} = '${value}'`
                            } else if (typeof(value) === "number"){
                               return `SET ${key} = ${value}`
                            }
                            
                        })
                        .join(",")
                        .replace(/,$/, "");

        
        const sqlQuery = "UPDATE orders " + result + " WHERE order_id = ?;"
        

        if (Object.hasOwn(updateData, "order_detail_items")){
            for(const item of updateData.order_detail_items){
                const detailID = item.order_detail_id
                if (detailID){
                    if (item.quantity > 0){
                        db.run(
                            `UPDATE order_details
                            SET quantity = ?, note = ?
                            WHERE order_detail_id = ? AND order_id = ?;`,
                            [item.quantity, item.note ?? "", detailID, orderID], (err) => {
                                if (err) logger.error("order_details cap nhat bi loi: ", err)
                            }
                        )
                    } else {
                        db.run(
                            `DELETE FROM order_details
                            WHERE order_detail_id = ? AND order_id = ?`,
                            [detailID, orderID], (err) => {
                                if (err) logger.error("order_details cap nhat bi loi")
                            }
                        )
                    }

                } else {
                    const detailSql = `
                        INSERT INTO order_details
                        (order_id, product_id, quantity, unit_price, note)
                        VALUES (?, ?, ?, ?, ?)
                    `;
                    db.run(detailSql, [orderID, item.product_id, item.quantity, item.unit_price, item.note ?? ""], (err) => {
                        if (err){
                            logger.error(err)
                        }
                    })
                }
            }
        }

        db.run(sqlQuery, [orderID], (err) => {
            if (err) {
                logger.error(err.message)
                resolve({
                    success: false,
                    message: "Lỗi cập nhật từ DB"
                })
            }
        })

        resolve({
            success: true,
            message: "Cập nhật đơn hàng thành công"
        })
       
    })
}


exports.getOrder = () => {
    return new Promise((resolve, reject)=> {
         try {
            const getOrderQuery = `SELECT
                o.order_id AS order_id,
                o.total_amount,
                o.employee_id,
                o.created_at,
                o.status,
                od.order_detail_id,
                od.quantity,
                od.unit_price,
                od.note,
                p.product_name,
                p.category,
                e.full_name
            FROM orders AS o
            INNER JOIN order_details AS od
                ON o.order_id = od.order_id
            LEFT JOIN products AS p
                ON od.product_id = p.product_id
            LEFT JOIN employees as e
	            on o.employee_id = e.employee_id  
            ORDER BY o.created_at DESC`

            db.all(getOrderQuery, [], (err, rows) => {
                if (err){
                    logger.error("Lay du lieu khong thanh cong:", err.message)
                    resolve({
                        success: false,
                        message: err.message
                    })
                }
                resolve({
                    success: true, 
                    data: rows,
                    message: "Lay du lieu thanh cong"
                })
            })


        } catch (err) {
            
        }

    })
   
}

