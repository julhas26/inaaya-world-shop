import { Router } from 'express';
import { home, productPage, womenPage, menPage, kidsPage, babyPage, shopPage, submitReview, subscribeNewsletter, wishlistPage, toggleWishlist } from '../controllers/shopController.js';
import * as auth from '../controllers/authController.js';
import * as order from '../controllers/orderController.js';
import * as admin from '../controllers/adminController.js';
import { googleStart, googleCallback } from '../controllers/googleAuthController.js';
import { facebookStart, facebookCallback, instagramStart } from '../controllers/socialAuthController.js';
import { requireLogin, requireAdmin } from '../middleware/auth.js';

const r = Router();
// Shop
r.get('/', home);
r.get('/product/:id', productPage);
r.get('/shop', shopPage);
r.get('/women', womenPage);
r.get('/men', menPage);
r.get('/kids', kidsPage);
r.get('/baby', babyPage);
r.get('/terms', (req,res)=>res.render('policy',{kind:'terms'}));
r.get('/privacy', (req,res)=>res.render('policy',{kind:'privacy'}));
r.get('/wishlist', wishlistPage);
r.post('/wishlist/toggle', requireLogin, toggleWishlist);
r.post('/product/:id/review', requireLogin, submitReview);
r.post('/newsletter', subscribeNewsletter);
// Auth + account
r.get('/auth', auth.showAuth);
r.post('/auth/register', auth.register);
r.post('/auth/login', auth.login);
r.get('/auth/forgot', auth.showForgot);
r.post('/auth/forgot', auth.requestReset);
r.post('/auth/reset', auth.resetPassword);
r.get('/logout', auth.logout);
r.get('/auth/google', googleStart);
r.get('/auth/google/callback', googleCallback);
r.get('/auth/facebook', facebookStart);
r.get('/auth/facebook/callback', facebookCallback);
r.get('/auth/instagram', instagramStart);
r.get('/account', requireLogin, auth.account);
r.post('/account/profile', requireLogin, auth.updateProfile);
r.post('/account/notifications/read', requireLogin, auth.markNotificationsRead);
// Orders
r.post('/checkout', requireLogin, order.checkout);
r.get('/memo/:billNo', order.memo);
r.get('/track', order.trackPage);
r.post('/track', order.track);
// Admin dashboard
r.get('/admin', requireAdmin, admin.dashboard);
r.post('/admin/order/:billNo/status', requireAdmin, admin.setStatus);
r.post('/admin/order/:billNo/delete', requireAdmin, admin.deleteOrder);
r.post('/admin/order/:billNo/verify-payment', requireAdmin, admin.verifyPayment);
r.post('/admin/product', requireAdmin, admin.addProduct);
r.post('/admin/product/:id/delete', requireAdmin, admin.deleteProduct);
r.post('/admin/product/:id/edit', requireAdmin, admin.editProduct);
r.post('/admin/settings', requireAdmin, admin.saveSettings);
r.post('/admin/change-password', requireAdmin, admin.changePassword);
r.post('/admin/notify', requireAdmin, admin.sendNotification);
r.post('/admin/review/:id/delete', requireAdmin, admin.deleteReview);
r.get('/admin/backup', requireAdmin, admin.backup);
export default r;
