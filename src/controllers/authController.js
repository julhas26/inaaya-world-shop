import { User } from '../models/User.js';
import bcrypt from 'bcryptjs';
import { Order } from '../models/Order.js';

const sessionUser = (u) => ({ id: u.id, name: u.name, phone: u.phone, email: u.email, address: u.address, role: u.role });

export const showAuth = (req, res) =>
  res.render('auth', { next: req.query.next || '/account', error: null, tab: req.query.tab === 'reg' ? 'reg' : 'login' });

export const register = (req, res) => {
  const { name, phone, email, address, password, next } = req.body;
  const em = String(email || '').trim().toLowerCase();
  if (!name || !phone || !em || !password)
    return res.render('auth', { next, error: 'Sob field puron koro', tab: 'reg' });
  if (User.exists(phone.trim(), em))
    return res.render('auth', { next, error: 'Ei phone/Gmail diye already account ache — Login koro', tab: 'reg' });
  const user = User.create({ name: name.trim(), phone: phone.trim(), email: em, address: (address || '').trim(), password });
  req.session.user = sessionUser(user);
  res.redirect(next || '/account');
};

export const login = (req, res) => {
  const { loginId, password, next } = req.body;
  const user = User.findByLogin(loginId || '');
  if (!user || !User.checkPassword(user, password || ''))
    return res.render('auth', { next, error: 'Phone/Gmail ba password bhul', tab: 'login' });
  req.session.user = sessionUser(user);
  res.redirect(user.role === 'admin' && (!next || next === '/account') ? '/admin' : (next || '/account'));
};

export const logout = (req, res) => req.session.destroy(() => res.redirect('/'));

export const account = (req, res) => {
  const mine = Order.byCustomer(req.session.user.phone)
    .filter(o => o.status !== 'Delivered & Paid').slice().reverse();
  res.render('account', { orders: mine, notifications: myNotifications(req) });
};

import { getDB, saveDB } from '../config/db.js';

export const updateProfile = (req, res) => {
  const me = User.findById(req.session.user.id);
  if (me) {
    if (req.body.name) me.name = req.body.name.trim();
    if (req.body.phone) me.phone = req.body.phone.trim();
    if (req.body.address !== undefined) me.address = req.body.address.trim();
    saveDB();
    req.session.user = { id: me.id, name: me.name, phone: me.phone, email: me.email, address: me.address, role: me.role };
  }
  res.redirect('/account');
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
export const requestReset = (req,res)=>{
  const user=User.findByLogin(req.body.loginId||'');
  if(user && user.role!=='admin'){
    user.resetCode=String(Math.floor(100000+Math.random()*900000));
    user.resetExpiry=Date.now()+30*60*1000; saveDB();
  }
  res.render('forgot',{error:null,msg:'Jodi account thake, reset code toiri hoyeche. Code pete amader WhatsApp e message koro: 01729-860253. Code 30 minute valid.'});
};
export const resetPassword = (req,res)=>{
  const user=User.findByLogin(req.body.loginId||'');
  if(!user||!user.resetCode||user.resetCode!==String(req.body.code||'').trim()||Date.now()>user.resetExpiry)
    return res.render('forgot',{error:'Code bhul ba expire hoye geche — abar code nao',msg:null});
  if(!req.body.password||req.body.password.length<6)
    return res.render('forgot',{error:'Password kompokkhe 6 character hote hobe',msg:null});
  user.passHash=bcrypt.hashSync(req.body.password,10); user.resetCode=null; user.resetExpiry=null; saveDB();
  res.render('auth',{next:'/account',error:null,tab:'login'});
};
