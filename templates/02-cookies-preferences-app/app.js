// EXAM PATTERN: cookie-parser + res.locals middleware + express-session
const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const path = require('node:path');

const app = express();
const port = Number(process.env.PORT || 3002);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(session({
  name: 'cmps278Session',
  secret: process.env.SESSION_SECRET || 'cmps278-exam-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 30 * 60 * 1000 }
}));
app.use(express.static(path.join(__dirname, 'public')));

const ALLOWED_THEMES = ['light', 'dark'];
const ALLOWED_LANGS = ['en', 'fr', 'ar'];
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

function valid(value, allowed, fallback) {
  return allowed.includes(value) ? value : fallback;
}

// EXAM PATTERN: Middleware injecting cookie preferences & session user into res.locals for all EJS views
app.use((req, res, next) => {
  res.locals.theme = valid(req.cookies.theme, ALLOWED_THEMES, 'light');
  res.locals.lang = valid(req.cookies.lang, ALLOWED_LANGS, 'en');
  res.locals.username = req.session.username || null;
  next();
});

app.get('/', (req, res) => {
  let visits = Number.parseInt(req.cookies.visits, 10);
  if (!Number.isInteger(visits) || visits < 0) visits = 0;
  visits += 1;

  res.cookie('visits', String(visits), { maxAge: THIRTY_DAYS, httpOnly: true, sameSite: 'lax' });
  res.render('home', { visits });
});

app.get('/settings', (req, res) => {
  res.render('settings', { error: req.query.error === '1' });
});

app.post('/settings', (req, res) => {
  const { theme, lang, remember } = req.body;
  if (!ALLOWED_THEMES.includes(theme) || !ALLOWED_LANGS.includes(lang)) {
    return res.redirect('/settings?error=1');
  }
  const options = { httpOnly: true, sameSite: 'lax' };
  if (remember === '30days') options.maxAge = THIRTY_DAYS;

  res.cookie('theme', theme, options);
  res.cookie('lang', lang, options);
  res.redirect('/');
});

app.post('/settings/reset', (req, res) => {
  const options = { httpOnly: true, sameSite: 'lax' };
  res.clearCookie('theme', options);
  res.clearCookie('lang', options);
  res.redirect('/settings');
});

app.post('/login', (req, res, next) => {
  const username = typeof req.body.username === 'string' ? req.body.username.trim() : '';
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return res.redirect('/?error=1');
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.username = username;
    res.redirect('/');
  });
});

app.post('/logout', (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie('cmps278Session');
    res.redirect('/');
  });
});

if (require.main === module) {
  app.listen(port, () => console.log(`Cookies & Preferences app at http://localhost:${port}`));
}

module.exports = app;
