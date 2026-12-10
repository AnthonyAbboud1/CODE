// EXAM PATTERN: Hybrid SSR (EJS) + REST JSON APIs (200, 201, 400, 404, 500)
const express = require('express');
const path = require('node:path');

const app = express();
const port = Number(process.env.PORT || 3003);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store (swap with pool.execute(...) for MySQL)
let nextId = 3;
const tasks = [
  { id: 1, title: 'Review SQL JOINs', done: false },
  { id: 2, title: 'Practice fetch() POST', done: true }
];

// SSR route: renders initial state
app.get('/', (req, res) => {
  res.render('index', { tasks });
});

// JSON API: GET all
app.get('/api/tasks', (req, res) => {
  res.status(200).json({ tasks });
});

// JSON API: POST create (returns 201 Created or 400 Bad Request)
app.post('/api/tasks', (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  if (title.length < 1 || title.length > 80) {
    return res.status(400).json({ error: 'Title must be 1–80 characters.' });
  }
  const task = { id: nextId++, title, done: false };
  tasks.unshift(task);
  res.status(201).json({ task });
});

// JSON API: PATCH toggle (returns 200 OK or 404 Not Found)
app.patch('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: 'Task not found.' });
  task.done = !task.done;
  res.status(200).json({ task });
});

// JSON API: DELETE (returns 200 OK or 404 Not Found)
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) return res.status(404).json({ error: 'Task not found.' });
  tasks.splice(index, 1);
  res.status(200).json({ deletedId: id });
});

// Global error handler for API & SSR
app.use((err, req, res, next) => {
  console.error(err);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'Internal server error.' });
  }
  res.status(500).send('Internal server error.');
});

if (require.main === module) {
  app.listen(port, () => console.log(`Hybrid SSR + Fetch app at http://localhost:${port}`));
}

module.exports = app;
