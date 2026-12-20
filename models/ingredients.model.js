const db = require("../config/db_sqlite3")
const logger = require("../config/logger")


exports.createIngredient = (data) => {
    return new Promise ((resolve, reject ) => {
        const sqlQuery = "INSERT INTO ingredients ( ingredient_name, unit, stock_quantity) VALUES (?, ?, ?)"
        for (const Item of data) {
            db.run(sqlQuery, [Item.ingredient_name, Item.unit, Item.stock_quantity], (err) => {
                if (err) {
                    logger.error(err.message)
                    return resolve(false)
                }
            })
            return resolve(true)
        }
    })
   
}