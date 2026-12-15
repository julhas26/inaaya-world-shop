import { getDB, saveDB, nextId } from '../config/db.js';

export const Product = {
  all() { return getDB().products; },
  findById(id) { return getDB().products.find(p => p.id === Number(id)); },
  create(data) {
    const p = { id: nextId(getDB().products), c1: '#6d144f', c2: '#4a0e3a', ...data };
    getDB().products.push(p); saveDB(); return p;
  },
  remove(id) {
    const db = getDB();
    db.products = db.products.filter(p => p.id !== Number(id)); saveDB();
  }
};
