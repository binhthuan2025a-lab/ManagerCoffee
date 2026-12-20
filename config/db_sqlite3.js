const sqlite3 = require("sqlite3").verbose()
const path = require("path")
const fs = require("fs");
const logger = require("./logger")

const dbPath = path.resolve(__dirname, "../databases/shopcoffe.db");


const db = new sqlite3.Database(dbPath, (err) => {
    if(err){
        logger.error("Loi ket noi sqlite3: %s", err.message)
    } else {
        logger.info("Da ket noi thanh cong sqlite3 tai %s", dbPath)
    }
});

db.run("PRAGMA foreign_keys = ON;", (err) => {
    if (err) {
        logger.error('Không thể bật foreign_keys: %s', err.message);
    }
});

// chay schema.sql
const schemaPath = path.join(__dirname, "../databases/schema.sql")
const sqlQuery = fs.readFileSync(schemaPath, "utf8")

db.exec(sqlQuery, (err) => {
    if (err){
        logger.error("Loi chay schema.sql:", err.message)
    } else {
        logger.info("Tao bang thanh cong")
    }

})

module.exports = db;


