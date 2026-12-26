const { Firestore } = require('@google-cloud/firestore');
const crypto = require('crypto');

// Lỗi có câu báo cho người dùng; lỗi khác chỉ ghi log
class Fail extends Error { constructor(status, message) { super(message); this.status = status; } }

// ---------- Tài khoản và quyền: lấy từ UEH Admin Hub ----------
const HUB_URL = (process.env.HUB_URL || 'https://admin-hub-sync.vercel.app').replace(/\/$/, '');
const HUB_APP = process.env.HUB_APP || 'van-phong-pham';
const HUB_ERR = {
  login: 'Sai tên đăng nhập hoặc mật khẩu.',
  locked: 'Nhập sai quá nhiều lần. Hãy thử lại sau 5 phút.',
  inactive: 'Tài khoản này đang bị khóa. Hãy liên hệ quản trị viên.',
  forbidden: 'Tài khoản của bạn chưa được giao ứng dụng này. Hãy liên hệ quản trị viên.',
};

// body: { ticket } | { username, password } | { grant }. Trả về { user, level, grant? }; bị từ chối thì throw Fail.
async function hub(body) {
  let r, d;
  try {
    r = await fetch(HUB_URL + '/api/verify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...body, app: HUB_APP }), signal: AbortSignal.timeout(10000),
    });
    d = await r.json();
  } catch (e) { console.error('hub', e); }
  if (r?.ok && d) return d;
  if (d && [400, 401, 403, 429].includes(r.status)) throw new Fail(r.status, HUB_ERR[d.error] || 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.');
  if (r) console.error('hub', r.status, d);
  throw new Fail(502, 'Không kết nối được máy chủ của Hub. Hãy thử lại sau.');
}

// Cookie giữ giấy phép 7 ngày của Hub (chuỗi ngẫu nhiên), nên không cần khóa ký riêng.
const cookie = (grant, maxAge = 604800) => `sid=${grant}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
const publicUser = (d) => ({ username: d.user.username, name: d.user.name, role: d.level });

// Nhớ kết quả 2 phút để không hỏi Hub ở mỗi lần gọi
const seen = new Map();
async function getUser(req) {
  const grant = /(?:^|;\s*)sid=([^;]+)/.exec(req.headers.cookie || '')?.[1];
  if (!grant) throw new Fail(401, 'Bạn chưa đăng nhập.');
  const key = crypto.createHash('sha256').update(grant).digest('hex');
  const hit = seen.get(key);
  if (hit && hit.until > Date.now()) return hit.user;
  seen.delete(key);
  let user;
  try { user = publicUser(await hub({ grant })); } catch (e) {
    // Hub từ chối giấy phép: hết hạn, bị khóa hoặc bị thu quyền
    throw [400, 401, 403].includes(e.status) ? new Fail(401, 'Phiên đăng nhập đã hết hạn hoặc quyền đã thay đổi. Hãy đăng nhập lại.') : e;
  }
  if (seen.size > 500) seen.clear();
  seen.set(key, { user, until: Date.now() + 120000 });
  return user;
}

// ---------- Dữ liệu: Firestore, chỉ máy chủ này đọc và ghi ----------
let db = null;
function firestore() {
  if (db) return db;
  let key;
  try { key = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT); } catch { /* thiếu hoặc dán sai */ }
  if (!key?.project_id || !key.private_key || !key.client_email) {
    throw new Fail(503, 'Máy chủ chưa có biến FIREBASE_SERVICE_ACCOUNT hợp lệ. Hãy xem mục Cài đặt trong README.');
  }
  return db = new Firestore({
    projectId: key.project_id, preferRest: true,
    credentials: { client_email: key.client_email, private_key: key.private_key },
  });
}

const run = (methods) => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const f = Object.hasOwn(methods, req.method) && methods[req.method];
    if (!f) throw new Fail(405, 'Yêu cầu không hợp lệ.');
    res.status(200).json(await f(req, res));
  } catch (e) {
    if (e instanceof Fail) return res.status(e.status).json({ error: e.message });
    console.error(e);
    res.status(500).json({ error: 'Máy chủ đang lỗi, thay đổi chưa được lưu. Hãy thử lại sau.' });
  }
};

module.exports = { Fail, hub, cookie, publicUser, getUser, firestore, run };
