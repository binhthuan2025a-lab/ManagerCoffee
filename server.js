require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser")
const cors = require("cors")
const logger = require("./config/logger");
const db = require("./config/db_sqlite3")
const userRouter = require("./router/user.router")
const orderRouter = require("./router/order.router")
const productRouter = require("./router/product.router")
const ingredientsRouter = require("./router/ingredients.router")
const swaggerUi = require("swagger-ui-express")
const YAML = require("yamljs")
const app = express();
const PORT = process.env.PORT
const swaggerDocument = YAML.load("./docs/swagger.yaml");

const allowedOrigins = [
  "http://localhost:5173", // Vite default
  "http://localhost:3000",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Cho phép request không có origin (như curl, Postman, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true, // Tương đương Access-Control-Allow-Credentials: true
  })
);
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
app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    swaggerOptions: {
      withCredentials: true,
    },
  })
);

app.use("/api/v1", userRouter)
app.use("/api/v1", orderRouter)
app.use("/api/v1", productRouter)
app.use("/api/v1", ingredientsRouter)

app.listen(PORT, () => {
    logger.info(`Server khoi dong tai cong ${PORT}`, { port: PORT });

    db.get("SELECT 1 AS status", (err, row) => {
        if (err) {
            logger.error('Kiểm tra cơ sở dữ liệu thất bại khi khởi động server', { error: err.message });
            console.error('Lỗi kết nối CSDL:', err.message);
        } else {
            logger.info('Kiểm tra cơ sở dữ liệu thành công', { db_status: row.status });
            console.log(`Server đang chạy tại: http://localhost:${PORT}`);
            console.log('Cơ sở dữ liệu SQLite đã sẵn sàng hoạt động!');
        }
    });
})


module.exports = app;