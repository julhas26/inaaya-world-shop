import { User } from '../models/User.js';
import bcrypt from 'bcryptjs';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';

const sessionUser = (u) => ({ id: u.id, name: u.name, phone: u.phone, email: u.email, address: u.address, district: u.district||'', upazila: u.upazila||'', role: u.role, photo: u.photo || '' });

export const showAuth = (req, res) =>
  res.render('auth', { next: req.query.next || '/account', error: null, tab: req.query.tab === 'reg' ? 'reg' : 'login' });

export const register = (req, res) => {
  const { name, phone, email, address, password, next } = req.body;
  const em = String(email || '').trim().toLowerCase();
  if (!name || !phone || !em || !password)
    return res.render('auth', { next, error: 'Please fill in all fields', tab: 'reg' });
  if (User.exists(phone.trim(), em))
    return res.render('auth', { next, error: 'An account already exists with this phone/Gmail — please log in', tab: 'reg' });
  const user = User.create({ name: name.trim(), phone: phone.trim(), email: em, address: (address || '').trim(), password });
  req.session.user = sessionUser(user);
  res.redirect(next || '/account');
};

export const login = (req, res) => {
  const { loginId, password, next } = req.body;
  const user = User.findByLogin(loginId || '');
  if (!user)
    return res.render('auth', { next, error: 'Account not found — no account exists with this phone/Gmail. Please register first.', tab: 'login' });
  if (!User.checkPassword(user, password || ''))
    return res.render('auth', { next, error: 'Wrong password — please try again, or use Forgot Password.', tab: 'login' });
  req.session.user = sessionUser(user);
  res.redirect(user.role === 'admin' && (!next || next === '/account') ? '/admin' : (next || '/account'));
};

export const logout = (req, res) => { req.session = null; res.redirect('/'); };

export const account = (req, res) => {
  const allMine = Order.byCustomer(req.session.user.phone);
  const mine = allMine.filter(o => o.status !== 'Delivered & Paid').slice().reverse();
  const delivered = allMine.filter(o => o.status === 'Delivered & Paid').slice().reverse();
  // Gentle review reminders: 1, 3, 7 days after delivery, max 3, stop once reviewed.
  const db = getDB(); db.notifications = db.notifications || []; db.reviews = db.reviews || [];
  let changed = false;
  for (const o of delivered) {
    if (!o.deliveredAt) { o.deliveredAt = o.ts || Date.now(); changed = true; }
    const days = (Date.now() - o.deliveredAt) / 86400000;
    for (const [idx, at] of [[1,1],[2,3],[3,7]]) {
      if (days < at) continue;
      for (const item of o.items) {
        const reviewed = db.reviews.some(r => r.productId === item.productId && r.phone === req.session.user.phone);
        const sent = db.notifications.some(n => n.reviewKey === o.billNo+'-'+item.productId+'-'+idx);
        if (!reviewed && !sent) {
          db.notifications.push({ id: Date.now()+idx, phone: req.session.user.phone,
            title: 'How was your product? ⭐', date: new Date().toLocaleDateString('en-GB'),
            message: 'You received '+item.name+'. Please share a short review — it helps us a lot!',
            productId: item.productId, reviewKey: o.billNo+'-'+item.productId+'-'+idx });
          changed = true;
        }
      }
    }
  }
  if (changed) saveDB();
  const reviewedIds = new Set((db.reviews||[]).filter(r=>r.phone===req.session.user.phone).map(r=>r.productId));
  const me = User.findById(req.session.user.id);
  const ids = Array.isArray(me?.wishlist) ? me.wishlist : [];
  const visible = Product.visible();
  const wishlist = ids.map(id => visible.find(p => p.id === id)).filter(Boolean);
  res.render('account', { saved: req.query.saved === '1', orders: mine, delivered, reviewedIds, notifications: myNotifications(req), wishlist, allProducts: visible });
};

import { getDB, saveDB } from '../config/db.js';

export const updateProfile = (req, res) => {
  const me = User.findById(req.session.user.id);
  if (me) {
    if (req.body.name) me.name = req.body.name.trim();
    if (req.body.phone) me.phone = req.body.phone.trim();
    if (req.body.email) me.email = req.body.email.trim().toLowerCase();
    if (req.body.newPassword && req.body.newPassword.length >= 6) me.passHash = bcrypt.hashSync(req.body.newPassword, 10);
    if (req.body.address !== undefined) me.address = req.body.address.trim();
    if (req.body.photo && String(req.body.photo).startsWith('data:image/') && req.body.photo.length < 300000) me.photo = req.body.photo;
    saveDB();
    req.session.user = sessionUser(me);
  }
  res.redirect('/account?saved=1');
};

export const myNotifications = (req) =>
  (getDB().notifications || []).filter(n => n.phone === req.session.user.phone || n.phone === 'ALL')
    .slice().reverse();

export const markNotificationsRead = (req, res) => {
  (getDB().notifications || []).forEach(n => {
    if (n.phone === req.session.user.phone) n.read = true;
  });
  saveDB(); res.redirect('/account');
};

export const showForgot = (req,res)=>res.render('forgot',{error:null,msg:null});
export const requestReset = async (req,res)=>{
  const user=User.findByLogin(req.body.loginId||'');
  if(user && user.role!=='admin'){
    user.resetCode=String(Math.floor(100000+Math.random()*900000));
    user.resetExpiry=Date.now()+30*60*1000; saveDB();
  }
  if(!user||user.role==='admin')
    return res.render('forgot',{error:'Account not found — no account exists with this phone/Gmail. Please register first.',msg:null});
  let emailed=false;
  if(process.env.SMTP_USER && process.env.SMTP_PASS && user.email){
    try{
      const nodemailer=(await import('nodemailer')).default;
      const t=nodemailer.createTransport(process.env.SMTP_HOST?{host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:false,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}}:{service:'gmail',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
      await t.sendMail({from:'INAAYA WORLD <'+(process.env.SMTP_FROM||process.env.SMTP_USER)+'>',to:user.email,subject:'INAAYA WORLD password reset code',text:'Your INAAYA WORLD password reset code is: '+user.resetCode+'\nIt is valid for 30 minutes. If you did not request this, ignore this email.'});
      emailed=true;
    }catch(e){ console.error('reset email failed',e.message); }
  }
  res.render('forgot',{error:null,msg: emailed
    ? 'Your reset code has been sent to your Gmail. You can also message us on WhatsApp: 01729-860253. The code is valid for 30 minutes.'
    : 'Your reset code has been created. Message us on WhatsApp to receive it: 01729-860253. The code is valid for 30 minutes.'});
};
export const resetPassword = (req,res)=>{
  const user=User.findByLogin(req.body.loginId||'');
  if(!user||!user.resetCode||user.resetCode!==String(req.body.code||'').trim()||Date.now()>user.resetExpiry)
    return res.render('forgot',{error:'The code is incorrect or has expired — please request a new code',msg:null});
  if(!req.body.password||req.body.password.length<6)
    return res.render('forgot',{error:'Password must be at least 6 characters',msg:null});
  user.passHash=bcrypt.hashSync(req.body.password,10); user.resetCode=null; user.resetExpiry=null; saveDB();
  res.render('auth',{next:'/account',error:null,tab:'login'});
};
