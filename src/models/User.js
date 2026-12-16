import bcrypt from 'bcryptjs';
import { getDB, saveDB, nextId } from '../config/db.js';

export const User = {
  findByLogin(id) {
    id = String(id).trim().toLowerCase();
    return getDB().users.find(u => u.phone === id || u.email === id);
  },
  findById(id) { return getDB().users.find(u => u.id === id); },
  exists(phone, email) {
    return getDB().users.some(u => u.phone === phone || u.email === email);
  },
  create({ name, phone, email, address, password }) {
    const user = { id: nextId(getDB().users), name, phone, email, address, role: 'customer',
                   passHash: bcrypt.hashSync(password, 10), wishlist: [] };
    getDB().users.push(user); saveDB();
    return user;
  },
  checkPassword(user, password) { return bcrypt.compareSync(password, user.passHash); },
  all() { return getDB().users; },
  wishlistIds(user) { return Array.isArray(user?.wishlist) ? user.wishlist : []; }
};
