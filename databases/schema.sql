PRAGMA foreign_keys = ON;


-- Nhân viên
CREATE TABLE IF NOT EXISTS employees (
    employee_id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT UNIQUE,
    email TEXT,
    account TEXT UNIQUE
);

-- khach hang
CREATE TABLE IF NOT EXISTS customers (
    customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,         
    phone TEXT UNIQUE NOT NULL,       
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- hoa don
CREATE TABLE IF NOT EXISTS orders (
    order_id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL, -- <--- ĐÂY LÀ KHÓA LIÊN KẾT VỚI NHÂN VIÊN
    customer_id INTEGER,
    total_amount REAL

);

-- chi tiet hoa don
CREATE TABLE IF NOT EXISTS order_details (
    order_detail_id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,         
    product_id INTEGER NOT NULL,       
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_price REAL NOT NULL,          
    note TEXT
);

-- bang san pham
CREATE TABLE IF NOT EXISTS products (
    product_id INTEGER PRIMARY KEY AUTOINCREMENT,     
    category TEXT NOT NULL,                     
    product_name TEXT NOT NULL,                       
    price REAL NOT NULL,                              
    status TEXT
    
);
-- bang nguyen lieu
CREATE TABLE IF NOT EXISTS ingredients (
    ingredient_id INTEGER PRIMARY KEY AUTOINCREMENT,
    ingredient_name TEXT NOT NULL UNIQUE,
    unit TEXT NOT NULL,                       
    stock_quantity REAL DEFAULT 0,           
    min_stock_level REAL DEFAULT 0            
);


-- bang cong thuc
CREATE TABLE IF NOT EXISTS recipe (
    recipe_id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,           
    ingredient_id INTEGER NOT NULL,           
    quantity_required REAL NOT NULL CHECK(quantity_required > 0)
    
);

