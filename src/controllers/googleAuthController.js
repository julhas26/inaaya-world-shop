// Google login (OAuth 2.0). To go live, set these env vars in hosting:
// GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, BASE_URL (e.g. https://inaayaworld.com)
// Redirect URI in Google Cloud Console: <BASE_URL>/auth/google/callback
import { User } from '../models/User.js';
import { getDB, saveDB, nextId } from '../config/db.js';

const cfg = () => ({
  id: process.env.GOOGLE_CLIENT_ID,
  secret: process.env.GOOGLE_CLIENT_SECRET,
  base: process.env.BASE_URL || 'http://localhost:3000'
});

export const googleStart = (req, res) => {
  const { id, base } = cfg();
  if (!id) return res.render('auth', { next: '/account', tab: 'login',
    error: 'Google login is not set up yet — it will go live once GOOGLE_CLIENT_ID is set in hosting. Please log in with your phone/Gmail for now.' });
  const params = new URLSearchParams({
    client_id: id, redirect_uri: base + '/auth/google/callback',
    response_type: 'code', scope: 'openid email profile', prompt: 'select_account'
  });
  res.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + params);
};

export const googleCallback = async (req, res) => {
  const { id, secret, base } = cfg();
  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: req.query.code, client_id: id, client_secret: secret,
        redirect_uri: base + '/auth/google/callback', grant_type: 'authorization_code' })
    });
    const token = await tokenRes.json();
    const info = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo',
      { headers: { Authorization: 'Bearer ' + token.access_token } })).json();
    let user = User.findByLogin(info.email);
    if (!user) {
      user = { id: nextId(getDB().users), name: info.name || 'Customer', phone: '',
               email: info.email, address: '', role: 'customer', passHash: '', google: true, photo: info.picture || '' };
      getDB().users.push(user); saveDB();
    }
    if (info.picture && !user.photo) { user.photo = info.picture; saveDB(); }
    req.session.user = { id: user.id, name: user.name, phone: user.phone,
                         email: user.email, address: user.address, role: user.role, photo: user.photo || '' };
    req.session.save(() => res.redirect('/account'));
  } catch {
    res.render('auth', { next: '/account', tab: 'login', error: 'Google login failed — please try again' });
  }
};
