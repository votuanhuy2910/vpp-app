//   GET                  -> { user, products, receipts }
//   POST { action, ... } -> như GET, sau khi đã lưu. Xem ACTIONS.
// Máy chủ tự tính trên dữ liệu mới nhất trong một giao dịch, nên nhiều người lưu cùng lúc không đè lên nhau.
const { isDeepStrictEqual } = require('util');
const { Fail, getUser, firestore, run } = require('./_lib');

const RANK = { view: 0, edit: 1, admin: 2 };
const text = (v, max, label, required = true) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (required && !s) throw new Fail(400, `Vui lòng nhập ${label}.`);
  if (s.length > max) throw new Fail(400, `Phần ${label} dài quá ${max} ký tự.`);
  return s;
};
const count = (v, label, min = 0) => {
  if (!Number.isSafeInteger(v) || v < min || v > 1e12) throw new Fail(400, `Phần ${label} phải là số nguyên từ ${min} trở lên.`);
  return v;
};
const num = (v) => Number(v) || 0;
const GONE = 'vừa được người khác thay đổi hoặc xóa. Dữ liệu mới đã được tải lại, hãy kiểm tra rồi làm lại.';

// Mỗi thao tác nhận (dữ liệu hiện tại, yêu cầu) và trả về phần cần ghi
const ACTIONS = {
  // base: sản phẩm lúc mở form sửa, null là thêm mới
  saveProduct: ['edit', ({ products }, { base, product }) => {
    const p = product || {};
    const next = {
      name: text(p.name, 200, 'tên sản phẩm'), unit: text(p.unit, 50, 'đơn vị tính'), cat: text(p.cat, 50, 'danh mục'),
      stock: count(p.stock, 'tồn kho'), min: count(p.min, 'tồn tối thiểu'), price: count(p.price, 'tổng kho đầu kỳ'),
    };
    if (!base) return { products: [...products, { id: Math.max(Date.now(), ...products.map((x) => num(x.id) + 1)), ...next }] };
    const i = products.findIndex((x) => isDeepStrictEqual(x, base));
    if (i < 0) throw new Fail(409, 'Sản phẩm này ' + GONE);
    return { products: products.with(i, { ...products[i], ...next }) };
  }],
  deleteProduct: ['admin', ({ products }, { id }) => {
    if (!products.some((x) => x.id === id)) throw new Fail(409, 'Sản phẩm này ' + GONE);
    return { products: products.filter((x) => x.id !== id) };
  }],
  // qty dương là nhập kho, âm là xuất kho
  adjust: ['edit', ({ products }, { id, qty }) => {
    if (!Number.isSafeInteger(qty) || !qty || Math.abs(qty) > 1e12) throw new Fail(400, 'Số lượng phải là số nguyên lớn hơn 0.');
    const i = products.findIndex((x) => x.id === id);
    if (i < 0) throw new Fail(409, 'Sản phẩm này ' + GONE);
    return { products: products.with(i, { ...products[i], stock: Math.max(0, num(products[i].stock) + qty) }) };
  }],
  addReceipt: ['edit', ({ products, receipts }, { receipt }) => {
    const f = receipt || {};
    if (!['xuat', 'nhap'].includes(f.type)) throw new Fail(400, 'Loại phiếu không hợp lệ.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date)) throw new Fail(400, 'Vui lòng chọn ngày.');
    if (!Array.isArray(f.items) || !f.items.length || f.items.length > 200) throw new Fail(400, 'Chưa có sản phẩm nào trong phiếu.');
    const next = [...products];
    const items = f.items.map((it) => {
      const qty = count(it?.qty, 'số lượng', 1), i = next.findIndex((x) => x.id === it.pid);
      if (i < 0) throw new Fail(409, 'Một sản phẩm trong phiếu ' + GONE);
      const p = next[i], stock = num(p.stock);
      if (f.type === 'xuat' && qty > stock) throw new Fail(400, `Không đủ tồn kho "${p.name}"! Hiện còn: ${stock.toLocaleString('vi-VN')} ${p.unit}.`);
      next[i] = { ...p, stock: f.type === 'xuat' ? stock - qty : stock + qty };
      return { pid: p.id, name: p.name, unit: p.unit, qty };
    });
    // Số phiếu lớn nhất + 1, để xóa phiếu cũ không làm trùng số
    const last = Math.max(0, ...receipts.map((r) => num(/^PGN-(\d+)$/.exec(r.id)?.[1])));
    return {
      products: next,
      receipts: [{
        id: 'PGN-' + String(last + 1).padStart(3, '0'), type: f.type, date: f.date,
        sender: text(f.sender, 200, 'người giao'), receiver: text(f.receiver, 200, 'người nhận'),
        from: text(f.from, 300, 'nơi giao'), to: text(f.to, 300, 'nơi nhận'), note: text(f.note, 2000, 'ghi chú', false), items,
      }, ...receipts],
    };
  }],
  // Gửi cả phiếu vì dữ liệu cũ có thể có hai phiếu trùng số
  deleteReceipt: ['admin', ({ products, receipts }, { receipt }) => {
    const i = receipts.findIndex((r) => isDeepStrictEqual(r, receipt));
    if (i < 0) throw new Fail(409, 'Phiếu này ' + GONE);
    const r = receipts[i];
    return {
      products: products.map((p) => {
        const it = r.items.find((x) => x.pid === p.id);
        return it ? { ...p, stock: Math.max(0, num(p.stock) + (r.type === 'xuat' ? it.qty : -it.qty)) } : p;
      }),
      receipts: receipts.toSpliced(i, 1),
    };
  }],
};

const KEYS = ['products', 'receipts'];
const refs = (db) => KEYS.map((k) => db.doc('vpp_store/vpp_' + k));
// Qua JSON để so sánh được với dữ liệu trình duyệt gửi lên
const read = (snaps) => Object.fromEntries(KEYS.map((k, i) => [k, JSON.parse(JSON.stringify(snaps[i].data()?.value ?? []))]));

module.exports = run({
  GET: async (req) => {
    const user = await getUser(req), db = firestore();
    return { user, ...read(await db.getAll(...refs(db))) };
  },
  POST: async (req) => {
    const user = await getUser(req), body = req.body || {};
    const [need, apply] = (Object.hasOwn(ACTIONS, body.action) && ACTIONS[body.action]) || [];
    if (!apply) throw new Fail(400, 'Yêu cầu không hợp lệ.');
    if (!(RANK[user.role] >= RANK[need])) throw new Fail(403, 'Bạn không có quyền thực hiện thao tác này.');
    const db = firestore(), docs = refs(db);
    const data = await db.runTransaction(async (tx) => {
      const now = read(await tx.getAll(...docs)), change = apply(now, body);
      KEYS.forEach((k, i) => { if (change[k]) tx.set(docs[i], { value: change[k] }); });
      return { ...now, ...change };
    });
    return { user, ...data };
  },
});
