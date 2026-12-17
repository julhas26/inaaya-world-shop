import express from 'express';
import cookieSession from 'cookie-session';
import helmet from 'helmet';
import compression from 'compression';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import webRoutes from './routes/web.js';
import { getDB, saveDB } from './config/db.js';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(express.urlencoded({ extended: true, limit: '8mb' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use(cookieSession({ name:'inaaya', secret: process.env.SESSION_SECRET || 'inaaya-session-secret-change-me', maxAge: 30*24*60*60*1000, httpOnly:true, sameSite:'lax' }));
app.use((req, res, next) => {
  try{ if(req.method==='GET' && !req.path.startsWith('/admin') && !req.path.includes('.')){ const db=getDB(); db.settings.dailyVisits=db.settings.dailyVisits||{}; const day=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Dhaka'}); const key=crypto.createHash('sha256').update((req.ip||'')+(req.headers['user-agent']||'')).digest('hex').slice(0,16); const rec=db.settings.dailyVisits[day]=db.settings.dailyVisits[day]||{visitors:{},views:0}; rec.views++; if(!rec.visitors[key]){rec.visitors[key]=req.session.user?req.session.user.id:0; saveDB();} } }catch(e){}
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
