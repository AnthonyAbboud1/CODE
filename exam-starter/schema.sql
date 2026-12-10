-- TODO: Modify for exam (database name, tables, columns, and seed data)
CREATE DATABASE IF NOT EXISTS exam_db;
USE exam_db;

DROP TABLE IF EXISTS sub_items;
DROP TABLE IF EXISTS items;

CREATE TABLE items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  status ENUM('active', 'completed') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sub_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  item_id INT NOT NULL,
  note TEXT NOT NULL,
  value INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

-- Seed data so the app renders real data immediately on first run
INSERT INTO items (title, category, status) VALUES
  ('Study Express & EJS', 'Coursework', 'active'),
  ('Build MySQL Schema', 'Database', 'completed'),
  ('Practice Fetch API', 'Frontend', 'active');

INSERT INTO sub_items (item_id, note, value) VALUES
  (1, 'Review res.render and res.locals', 10),
  (1, 'Check cookie-parser middleware order', 5),
  (2, 'Test ON DELETE CASCADE', 15);
