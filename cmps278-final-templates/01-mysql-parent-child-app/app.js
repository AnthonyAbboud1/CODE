// EXAM PATTERN: Parent-Child CRUD with parameterized queries, app.param, and JOINs
require('dotenv').config();
const express = require('express');
const path = require('node:path');
const pool = require('./db');
const { nextStatus, validateProjectTitle } = require('./lib/domain');

const app = express();
const port = Number(process.env.PORT || 3001);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// EXAM PATTERN: app.param() to validate & preload parent resource
app.param('projectId', async (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(404).render('error', { message: 'Project not found.' });
  try {
    const [rows] = await pool.execute('SELECT * FROM projects WHERE id = ?', [Number(id)]);
    if (!rows.length) return res.status(404).render('error', { message: 'Project not found.' });
    req.project = rows[0];
    next();
  } catch (err) {
    next(err);
  }
});

// List all projects with log count (LEFT JOIN + GROUP BY)
app.get('/', async (req, res, next) => {
  try {
    const [projects] = await pool.execute(`
      SELECT p.*, COUNT(t.id) AS log_count
      FROM projects p
      LEFT JOIN task_logs t ON t.project_id = p.id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);
    res.render('index', { projects, error: '' });
  } catch (err) {
    next(err);
  }
});

// Create parent + initial child log (returning insertId)
app.post('/projects', async (req, res, next) => {
  const check = validateProjectTitle(req.body.title);
  if (!check.valid) {
    const [projects] = await pool.execute('SELECT *, 0 AS log_count FROM projects ORDER BY id DESC').catch(() => [[]]);
    return res.status(400).render('index', { projects, error: check.error });
  }
  try {
    const [result] = await pool.execute(
      'INSERT INTO projects (title, status, metadata) VALUES (?, ?, ?)',
      [check.title, 'open', JSON.stringify({ createdBy: 'student' })]
    );
    await pool.execute(
      'INSERT INTO task_logs (project_id, action) VALUES (?, ?)',
      [result.insertId, 'Project created']
    );
    res.redirect(303, `/projects/${result.insertId}`);
  } catch (err) {
    next(err);
  }
});

// View single parent + child logs
app.get('/projects/:projectId', async (req, res, next) => {
  try {
    const [logs] = await pool.execute(
      'SELECT * FROM task_logs WHERE project_id = ? ORDER BY created_at DESC, id DESC',
      [req.project.id]
    );
    res.render('detail', { project: req.project, logs });
  } catch (err) {
    next(err);
  }
});

// Update parent status + insert child log
app.post('/projects/:projectId/advance', async (req, res, next) => {
  try {
    const updatedStatus = nextStatus(req.project.status);
    await pool.execute('UPDATE projects SET status = ? WHERE id = ?', [updatedStatus, req.project.id]);
    await pool.execute('INSERT INTO task_logs (project_id, action) VALUES (?, ?)', [
      req.project.id,
      `Status changed to ${updatedStatus}`
    ]);
    res.redirect(303, `/projects/${req.project.id}`);
  } catch (err) {
    next(err);
  }
});

// Delete parent (ON DELETE CASCADE removes child task_logs automatically)
app.post('/projects/:projectId/delete', async (req, res, next) => {
  try {
    await pool.execute('DELETE FROM projects WHERE id = ?', [req.project.id]);
    res.redirect(303, '/');
  } catch (err) {
    next(err);
  }
});

app.use((req, res) => res.status(404).render('error', { message: 'Page not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { message: 'Internal server error.' });
});

if (require.main === module) {
  app.listen(port, () => console.log(`Parent-Child CRUD app running at http://localhost:${port}`));
}

module.exports = app;
