// EXAM PATTERN: Standard Express + EJS + Static + Error Handling setup
require('dotenv').config();
const express = require('express');
const path = require('node:path');
const cookieParser = require('cookie-parser');
const pool = require('./db');
const { normalizeTitle, isValidTitle } = require('./lib/helpers');

const app = express();
const port = Number(process.env.PORT || 3000);

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Core middleware
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', async (req, res, next) => {
  try {
    const [items] = await pool.execute('SELECT * FROM items ORDER BY id DESC');
    res.render('index', { items, error: '' });
  } catch (err) {
    next(err);
  }
});

app.post('/items', async (req, res, next) => {
  const title = normalizeTitle(req.body.title);
  if (!isValidTitle(title)) {
    const [items] = await pool.execute('SELECT * FROM items ORDER BY id DESC').catch(() => [[]]);
    return res.status(400).render('index', { items, error: 'Title must be 1–100 characters.' });
  }
  try {
    await pool.execute('INSERT INTO items (title) VALUES (?)', [title]);
    res.redirect(303, '/');
  } catch (err) {
    next(err);
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', { message: 'Page not found.' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { message: 'Internal server error.' });
});

if (require.main === module) {
  app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
}

module.exports = app;
