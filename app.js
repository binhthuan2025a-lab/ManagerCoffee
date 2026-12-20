require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser")
const logger = require("./config/logger");
const db = require("./config/db_sqlite3")
const userRouter = require("./router/user.router")
const orderRouter = require("./router/order.router")
const cors = require("cors");

const app = express();


const PORT = process.env.PORT

app.use(express.json());
app.use(cookieParser());
app.use((req, res, next) => {
    logger.info("HTTP request", {
        method: req.method,
        url: req.url,
        ip: req.ip
    });
    next();
})

app.use("/api/v1", userRouter);
app.use("/api/v1", orderRouter);



module.exports = app;