//   POST { username, password } -> { user }   đăng nhập bằng tài khoản Hub
//   DELETE                      -> { ok }     đăng xuất
const { Fail, hub, cookie, publicUser, run } = require('./_lib');

module.exports = run({
  POST: async (req, res) => {
    const { username, password } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
      throw new Fail(400, 'Hãy nhập tên đăng nhập và mật khẩu.');
    }
    const d = await hub({ username: username.trim(), password });
    res.setHeader('Set-Cookie', cookie(d.grant));
    return { user: publicUser(d) };
  },
  DELETE: async (req, res) => {
    res.setHeader('Set-Cookie', cookie('', 0));
    return { ok: true };
  },
});
