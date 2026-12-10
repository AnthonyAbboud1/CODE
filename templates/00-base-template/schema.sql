-- EXAM PATTERN: Standard MySQL schema with database creation and auto-increment primary key
CREATE DATABASE IF NOT EXISTS cmps278_app;
USE cmps278_app;

DROP TABLE IF EXISTS items;
CREATE TABLE items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  status ENUM('active', 'archived') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);
