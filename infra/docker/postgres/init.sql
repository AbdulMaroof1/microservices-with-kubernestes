-- Runs ONLY on first start (when the postgres_data volume is empty)
-- product_db is created by POSTGRES_DB in .env
CREATE DATABASE order_db;
CREATE DATABASE payment_db;
