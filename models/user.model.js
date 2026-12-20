const db = require("../config/db_sqlite3")
const logger = require("../config/logger")

exports.createUserDB = (data) => {
    
    return new Promise((resolve, reject ) => {
        const sqlQuery = `INSERT INTO employees (account, password, full_name, role) VALUES (?, ?, ?, ?)`
        db.run(sqlQuery, data, (err) => {
            if (err){
                logger.error("loi khi them du lieu: ", err.message)
                resolve(false)
            } else {
                logger.info("tao tai khoan thanh cong")
                resolve(true)
            }
        }); 
    });
};


exports.getInfoUserDB = (data) => {
    return new Promise((resolve, reject) => {
        const username = data[0]
        const sqlQuery = `select account, full_name, password , role, employee_id from employees where account = (?)`
        db.get(sqlQuery, [username], (err, rows) => {
            if(err){
                logger.error("loi khi them du lieu: ", err.message)
                resolve({
                    success: false,
                    message: "Không có tài khoản trong dữ liệu"
                })
            } else {
               resolve({
                    success: true,
                    message: "Có tài khoản trong dữ liệu",
                    data: rows
               })

            }
        })
    })
}


exports.getListUser = () => {
    return new Promise((resolve, reject) => {
        const sqlQuery = `select account, full_name , role, employee_id from employees`
        db.all(sqlQuery, [] ,(err, rows) => {
            if (err) {
                logger.err("loi khi lay du lieu: ", err.message)
            } else {
                resolve({
                    success: true, 
                    message: "Lấy Thông Tin Thành Công",
                    data: rows
                })
            }
        })
    })
}




exports.changePasswordDB = (data) => {
    return new Promise((resolve, reject) => {
        const sqlQuery = `UPDATE employees SET password = ? where account = ?`
        db.run(sqlQuery, data, (err) => {
            if(err){
                resolve(false)
            }else{
                resolve(true)
            }
        })
    })
}