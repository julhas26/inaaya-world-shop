// Facebook / Instagram login (Meta OAuth). To go live, set these env vars in hosting:
// FACEBOOK_APP_ID, FACEBOOK_APP_SECRET, BASE_URL
// Redirect URI in the Meta app: <BASE_URL>/auth/facebook/callback
import { User } from '../models/User.js';
import { getDB, saveDB, nextId } from '../config/db.js';

const cfg = () => ({
  id: process.env.FACEBOOK_APP_ID,
  secret: process.env.FACEBOOK_APP_SECRET,
  base: process.env.BASE_URL || 'http://localhost:3000'
});

const notSetup = (res, name) => res.render('auth', { next: '/account', tab: 'login',
  error: name + ' login is not set up yet — it will go live once the Meta app ID/secret is set in hosting. Please log in with your phone/Gmail for now.' });

export const facebookStart = (req, res) => {
  const { id, base } = cfg();
  if (!id) return notSetup(res, 'Facebook');
  const params = new URLSearchParams({
    client_id: id, redirect_uri: base + '/auth/facebook/callback',
    response_type: 'code', scope: 'public_profile,email'
  });
  res.redirect('https://www.facebook.com/v21.0/dialog/oauth?' + params);
};

export const instagramStart = (req, res) => {
  const { id } = cfg();
  if (!id) return notSetup(res, 'Instagram');
  return facebookStart(req, res);
};

export const facebookCallback = async (req, res) => {
  const { id, secret, base } = cfg();
  try {
    const tokenRes = await fetch('https://graph.facebook.com/v21.0/oauth/access_token?' +
      new URLSearchParams({ client_id: id, client_secret: secret,
        redirect_uri: base + '/auth/facebook/callback', code: req.query.code }));
    const token = await tokenRes.json();
    const info = await (await fetch('https://graph.facebook.com/me?fields=id,name,email&access_token=' +
      token.access_token)).json();
    const email = info.email || ('fb' + info.id + '@facebook.inaaya');
    let user = User.findByLogin(email);
    if (!user) {
      user = { id: nextId(getDB().users), name: info.name || 'Customer', phone: '',
               email, address: '', role: 'customer', passHash: '', facebook: true };
      getDB().users.push(user); saveDB();
    }
    req.session.user = { id: user.id, name: user.name, phone: user.phone,
                         email: user.email, address: user.address, role: user.role };
    res.redirect('/account');
  } catch {
    res.render('auth', { next: '/account', tab: 'login', error: 'Facebook login failed — please try again' });
  }
};
