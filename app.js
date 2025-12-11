const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');
const passport = require('passport');
const flash = require('connect-flash');
require('dotenv').config();

const connectDB = require('./config/db');

// Import routes
const indexRouter = require('./routes/index');
const authRouter = require('./routes/auth');
const dashboardRouter = require('./routes/dashboard');
const residentsRouter = require('./routes/residents');
const tasksRouter = require('./routes/tasks');

// Passport config
require('./config/passport')(passport);

const app = express();

// ===============================
// CONNECT TO DATABASE
// ===============================
connectDB();

// ===============================
// VIEW ENGINE
// ===============================
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'hbs');

// Register HBS helpers and partials
const hbs = require('hbs');

// Load partials folder
hbs.registerPartials(path.join(__dirname, 'views/partials'));

// Helpers
hbs.registerHelper('eq', (a, b) => a === b);

hbs.registerHelper('formatDate', date =>
  date ? new Date(date).toLocaleString() : ''
);

hbs.registerHelper('age', dob => {
  if (!dob) return '';
  const diff = Date.now() - new Date(dob).getTime();
  return Math.abs(new Date(diff).getUTCFullYear() - 1970);
});

hbs.registerHelper('formatDateInput', date =>
  date ? new Date(date).toISOString().slice(0, 16) : ''
);

hbs.registerHelper('substring', (str, start, end) =>
  str ? String(str).substring(start, end).toUpperCase() : ''
);

hbs.registerHelper('multiply', (a, b) => a * b);

hbs.registerHelper('divide', (a, b) => (b !== 0 ? a / b : 0));

// ===============================
// MIDDLEWARE
// ===============================
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// ===============================
// SESSION
// ===============================
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
  })
);

// ===============================
// PASSPORT
// ===============================
app.use(passport.initialize());
app.use(passport.session());

// ===============================
// FLASH MESSAGES
// ===============================
app.use(flash());

// Make variables available to all templates
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  next();
});

// ===============================
// ROUTES
// ===============================
app.use('/', indexRouter);
app.use('/auth', authRouter);
app.use('/dashboard', dashboardRouter);
app.use('/residents', residentsRouter);
app.use('/tasks', tasksRouter);

// ===============================
// ERROR HANDLERS
// ===============================

// 404 handler
app.use((req, res, next) => {
  next(createError(404));
});

// General error handler
app.use((err, req, res, next) => {
  res.locals.message = err.message;

  // Show stack trace only in development
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
