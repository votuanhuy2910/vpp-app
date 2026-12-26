// UEH Admin Hub gửi vé tới đây. Đổi vé lấy quyền rồi tạo phiên, người dùng không phải nhập mật khẩu.
const { hub, cookie } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  if (req.method !== 'POST') return res.status(405).send('Hãy mở ứng dụng này từ UEH Admin Hub.');
  try {
    const d = await hub({ ticket: String((req.body || {}).ticket || '') });
    res.setHeader('Set-Cookie', cookie(d.grant));
    res.setHeader('Location', '/');
    return res.status(303).end();
  } catch (e) {
    return res.status(e.status || 500).send(e.status === 502 ? e.message
      : 'Phiên mở từ Hub đã hết hạn hoặc bạn chưa được giao ứng dụng này. Hãy đóng tab rồi mở lại từ Hub.');
  }
};
