CREATE DATABASE IF NOT EXISTS inventory_management;
USE inventory_management;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS supplier_products;
DROP TABLE IF EXISTS suppliers;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id VARCHAR(50) PRIMARY KEY,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(120) NOT NULL,
  role ENUM('admin', 'shop_owner', 'supplier') NOT NULL,
  contact_details VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE suppliers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  contact_details VARCHAR(255) NOT NULL,
  user_id VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_supplier_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE products (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  reorder_level INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE supplier_products (
  supplier_id VARCHAR(50) NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  supplier_price DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (supplier_id, product_id),
  CONSTRAINT fk_supplier_products_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE,
  CONSTRAINT fk_supplier_products_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE orders (
  id VARCHAR(50) PRIMARY KEY,
  shop_owner_id VARCHAR(50) NOT NULL,
  supplier_id VARCHAR(50) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'confirmed', 'shipped', 'delivered') NOT NULL DEFAULT 'pending',
  order_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_shop_owner FOREIGN KEY (shop_owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_orders_supplier FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE CASCADE
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

INSERT INTO users (id, email, password, name, role, contact_details) VALUES
('user-1', 'admin@inventory.com', '$2y$10$MPCHqp3ryMt5p1sx8A01NezjMbhWSUrQzph.fG6cjpU.0j1QZ/FXS', 'Admin User', 'admin', NULL),
('user-2', 'shop@example.com', '$2y$10$pOwqSWvcLApPOPpNMECD9OZqJmCjxaCfAVV5MgeH8N3983rXXhwEy', 'John Shop', 'shop_owner', NULL),
('user-3', 'supplier1@example.com', '$2y$10$8ai53FGk/hA/88wa3YaSgOXLzMrMR.AA08l41XPLFgG0bWgmT22hC', 'Global Supplies Co.', 'supplier', '+1-555-0101'),
('user-4', 'supplier2@example.com', '$2y$10$8ai53FGk/hA/88wa3YaSgOXLzMrMR.AA08l41XPLFgG0bWgmT22hC', 'Tech Parts Inc.', 'supplier', '+1-555-0102'),
('user-5', 'shop2@example.com', '$2y$10$pOwqSWvcLApPOPpNMECD9OZqJmCjxaCfAVV5MgeH8N3983rXXhwEy', 'Sarah Store', 'shop_owner', NULL);

INSERT INTO suppliers (id, name, contact_details, user_id) VALUES
('supplier-1', 'Global Supplies Co.', '+1-555-0101 | contact@globalsupplies.com', 'user-3'),
('supplier-2', 'Tech Parts Inc.', '+1-555-0102 | info@techparts.com', 'user-4');

INSERT INTO products (id, name, category, price, stock_quantity, reorder_level) VALUES
('prod-1', 'Laptop Dell XPS 13', 'Electronics', 999.99, 5, 10),
('prod-2', 'Wireless Mouse', 'Accessories', 29.99, 45, 20),
('prod-3', 'USB-C Cable', 'Cables', 12.99, 8, 15),
('prod-4', 'Mechanical Keyboard', 'Accessories', 79.99, 25, 10),
('prod-5', 'Monitor 27"', 'Electronics', 349.99, 3, 8),
('prod-6', 'Webcam HD', 'Electronics', 69.99, 15, 12),
('prod-7', 'Headphones', 'Audio', 149.99, 20, 15),
('prod-8', 'Phone Case', 'Accessories', 19.99, 2, 25);

INSERT INTO supplier_products (supplier_id, product_id, supplier_price) VALUES
('supplier-1', 'prod-1', 899.99),
('supplier-1', 'prod-2', 24.99),
('supplier-1', 'prod-3', 10.99),
('supplier-1', 'prod-5', 299.99),
('supplier-1', 'prod-7', 129.99),
('supplier-1', 'prod-8', 15.99),
('supplier-2', 'prod-1', 919.99),
('supplier-2', 'prod-3', 11.49),
('supplier-2', 'prod-4', 69.99),
('supplier-2', 'prod-5', 319.99),
('supplier-2', 'prod-6', 59.99);

INSERT INTO orders (id, shop_owner_id, supplier_id, total_amount, status, order_date) VALUES
('order-1', 'user-2', 'supplier-1', 4609.85, 'pending', '2026-04-05'),
('order-2', 'user-2', 'supplier-2', 859.87, 'confirmed', '2026-04-03');

INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
('order-1', 'prod-1', 5, 899.99),
('order-1', 'prod-3', 10, 10.99),
('order-2', 'prod-4', 8, 69.99),
('order-2', 'prod-6', 5, 59.99);

-- Demo passwords after import:
-- admin@inventory.com / admin123
-- shop@example.com / shop123
-- supplier1@example.com / supplier123
-- supplier2@example.com / supplier123
