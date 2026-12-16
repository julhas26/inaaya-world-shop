import { getDB, saveDB } from '../config/db.js';

export const STATUSES = ['Pending', 'Confirmed', 'Dispatched', 'Delivered & Paid', 'Returned'];

export const Order = {
  all() { return getDB().orders; },
  findByBill(billNo) { return getDB().orders.find(o => o.billNo === billNo); },
  findForTrack(q) {
    q = String(q).trim().toLowerCase();
    return getDB().orders.find(o => o.billNo.toLowerCase() === q || o.phone === q);
  },
  byCustomer(phone) { return getDB().orders.filter(o => o.phone === phone); },
  create(order) { getDB().orders.push(order); saveDB(); return order; },
  setStatus(billNo, status) {
    const o = this.findByBill(billNo);
    if (o && STATUSES.includes(status)) {
      if (status === 'Returned' && o.status !== 'Returned' && !o.stockReturned) {
        (o.items || []).forEach(i => { const p = getDB().products.find(x => x.id === i.productId); if (p && p.stock !== null && p.stock !== undefined) p.stock += i.qty; });
        o.stockReturned = true;
      }
      o.status = status; if (status==='Delivered & Paid' && !o.deliveredAt) o.deliveredAt=Date.now(); saveDB(); }
    return o;
  },
  remove(billNo) {
    const db = getDB();
    db.orders = db.orders.filter(o => o.billNo !== billNo); saveDB();
  }
};
// appended: payment verification
Order.verifyPayment = function (billNo) {
  const o = this.findByBill(billNo);
  if (o) { o.paymentStatus = 'Payment Verified'; saveDB(); }
  return o;
};
