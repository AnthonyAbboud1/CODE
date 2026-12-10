// TODO: Modify for exam (routes, table names, and validation)
require('dotenv').config();
const express = require('express');
const path = require('node:path');
const cookieParser = require('cookie-parser');
const pool = require('./db');
const { validateItemInput, computeSummary } = require('./lib/logic');

const app = express();
const port = Number(process.env.PORT || 3000);

// 1. Middleware in proper order
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// 2. Global middleware exposing cookie preferences to all EJS views
app.use((req, res, next) => {
  res.locals.theme = req.cookies.theme === 'dark' ? 'dark' : 'light';
  res.locals.filter = req.cookies.filter || 'all';
  next();
});

// 3. SSR + Form Redirect Routes
// TODO: Modify for exam (change table/column names)
app.get('/', async (req, res, next) => {
  try {
    const activeFilter = req.query.status || res.locals.filter;
    let query = 'SELECT * FROM items ORDER BY id DESC';
    const params = [];

    if (activeFilter === 'active' || activeFilter === 'completed') {
      query = 'SELECT * FROM items WHERE status = ? ORDER BY id DESC';
      params.push(activeFilter);
    }

    const [items] = await pool.execute(query, params);
    res.render('index', { items, activeFilter, error: '' });
  } catch (err) {
    next(err);
  }
});

app.post('/items', async (req, res, next) => {
  const check = validateItemInput(req.body);
  if (!check.valid) {
    try {
      const [items] = await pool.execute('SELECT * FROM items ORDER BY id DESC');
      return res.status(400).render('index', { items, activeFilter: 'all', error: check.error });
    } catch (err) {
      return next(err);
    }
  }

  try {
    await pool.execute('INSERT INTO items (title, category) VALUES (?, ?)', [check.title, check.category]);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

app.post('/preferences', (req, res) => {
  const theme = req.body.theme === 'dark' ? 'dark' : 'light';
  const filter = ['all', 'active', 'completed'].includes(req.body.filter) ? req.body.filter : 'all';

  res.cookie('theme', theme, { maxAge: 30 * 24 * 60 * 60 * 1000, httpOnly: true, sameSite: 'lax' });
  res.cookie('filter', filter, { maxAge: 30 * 24 * 60 * 60 * 1000, httpOnly: true, sameSite: 'lax' });
  res.redirect('back');
});

app.get('/items/:id', async (req, res, next) => {
  try {
    const [items] = await pool.execute('SELECT * FROM items WHERE id = ?', [req.params.id]);
    if (!items.length) {
      return res.status(404).render('error', { message: 'Item not found.' });
    }

    const [subItems] = await pool.execute(
      'SELECT * FROM sub_items WHERE item_id = ? ORDER BY id DESC',
      [req.params.id]
    );
    const summary = computeSummary(subItems);
    res.render('detail', { item: items[0], subItems, summary });
  } catch (err) {
    next(err);
  }
});

// 4. REST JSON API Routes (for dynamic fetch UI)
// TODO: Modify for exam (API endpoints and JSON payloads)
app.post('/api/items/:id/sub-items', async (req, res, next) => {
  const note = typeof req.body.note === 'string' ? req.body.note.trim() : '';
  const value = Number(req.body.value || 0);

  if (!note) {
    return res.status(400).json({ error: 'Note is required.' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO sub_items (item_id, note, value) VALUES (?, ?, ?)',
      [req.params.id, note, Number.isFinite(value) ? value : 0]
    );
    const [rows] = await pool.execute('SELECT * FROM sub_items WHERE id = ?', [result.insertId]);
    res.status(201).json({ subItem: rows[0] });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/items/:id/status', async (req, res, next) => {
  try {
    const [items] = await pool.execute('SELECT * FROM items WHERE id = ?', [req.params.id]);
    if (!items.length) return res.status(404).json({ error: 'Item not found.' });

    const nextStatus = items[0].status === 'active' ? 'completed' : 'active';
    await pool.execute('UPDATE items SET status = ? WHERE id = ?', [nextStatus, req.params.id]);
    res.status(200).json({ id: Number(req.params.id), status: nextStatus });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/items/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM items WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Item not found.' });
    res.status(200).json({ deletedId: Number(req.params.id) });
  } catch (err) {
    next(err);
  }
});

// 5. Centralized Error Handler
app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found.' });
  res.status(404).render('error', { message: 'Page not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'Internal server error.' });
  }
  res.status(500).render('error', { message: 'Internal server error.' });
});

if (require.main === module) {
  app.listen(port, () => console.log(`Exam starter running at http://localhost:${port}`));
}

module.exports = app;
