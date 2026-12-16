import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import compression from 'compression';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import webRoutes from './routes/web.js';
import { getDB } from './config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(express.urlencoded({ extended: true, limit: '8mb' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'inaaya-world-secret-change-me',
  resave: false, saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }
}));
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.settings = getDB().settings;
  res.locals.allProducts = getDB().products.filter(p => !p.hidden);
  const me = req.session.user ? getDB().users.find(u => u.id === req.session.user.id) : null;
  res.locals.wishlistIds = Array.isArray(me?.wishlist) ? me.wishlist : [];
  next();
});
app.use('/', webRoutes);
app.use((req, res) => res.status(404).send('Page not found — <a href="/">Go to Shop</a>'));
export default app;
