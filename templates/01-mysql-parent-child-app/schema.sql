-- EXAM PATTERN: Parent-Child Relational Schema (ON DELETE CASCADE, ENUM, JSON, TIMESTAMP)
CREATE DATABASE IF NOT EXISTS cmps278_projects;
USE cmps278_projects;

DROP TABLE IF EXISTS task_logs;
DROP TABLE IF EXISTS projects;

CREATE TABLE projects (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(80) NOT NULL,
  status ENUM('open', 'in_progress', 'completed') NOT NULL DEFAULT 'open',
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

CREATE TABLE task_logs (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  project_id INT UNSIGNED NOT NULL,
  action VARCHAR(60) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_project_logs (project_id, created_at),
  CONSTRAINT fk_project_logs FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);
