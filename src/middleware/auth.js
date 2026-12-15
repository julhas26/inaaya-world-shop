export const requireLogin = (req, res, next) => {
  if (!req.session.user) return res.redirect('/auth?next=' + encodeURIComponent(req.method === 'POST' ? '/?cart=open' : req.originalUrl));
  next();
};
export const requireAdmin = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') return res.redirect('/auth?next=/admin');
  next();
};
