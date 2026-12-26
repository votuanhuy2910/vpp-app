# Văn phòng phẩm tuyển sinh

Quản lý sản phẩm, tồn kho và phiếu giao nhận của Ban Đào tạo UEH.

- `src/App.js`: giao diện (React, Create React App)
- `api/`: máy chủ (Vercel Functions). `store.js` đọc và lưu dữ liệu, `auth.js` và `hub-login.js` lo đăng nhập
- Dữ liệu nằm ở Firestore của dự án `ueh-vpp-app`, trong `vpp_store/vpp_products` và `vpp_store/vpp_receipts`. Chỉ máy chủ được đọc và ghi

## Đăng nhập và quyền
Dùng tài khoản UEH Admin Hub: mở từ Hub thì vào thẳng, mở link thì nhập tên đăng nhập và mật khẩu của Hub. Đổi hoặc thu quyền trong Hub có hiệu lực sau tối đa 2 phút.

| Quyền trong Hub | Được làm |
|---|---|
| Quản trị | Toàn quyền |
| Được sửa | Thêm, sửa sản phẩm, chỉnh tồn kho, lập phiếu |
| Chỉ xem | Chỉ xem |

## Cài đặt trên Vercel
1. Firebase Console → dự án `ueh-vpp-app` → **Project settings → Service accounts → Generate new private key**. File tải về là chìa khóa vào toàn bộ dữ liệu: không gửi cho ai, không đưa lên GitHub.
2. Vercel → **Add New → Project** → chọn repo này. Framework: **Create React App**.
3. **Environment Variables**: thêm `FIREBASE_SERVICE_ACCOUNT`, dán toàn bộ nội dung file ở bước 1, rồi **Deploy**.
4. Deploy xong thì xóa file đã tải về.

Không bắt buộc: `HUB_URL` (mặc định `https://admin-hub-sync.vercel.app`), `HUB_APP` (mã ứng dụng trong Hub, mặc định `van-phong-pham`).

Luật trong `firestore.rules` chặn mọi truy cập trực tiếp từ trình duyệt. Đưa lên bằng `firebase deploy --only firestore:rules`, hoặc dán vào Firebase Console → **Firestore → Rules**.

## Chạy trên máy
`npx vercel dev` chạy cả giao diện và `api/`, cần `FIREBASE_SERVICE_ACCOUNT` trong file `.env` và Node 22 trở lên. `npm start` chỉ chạy giao diện.

## Địa chỉ cũ
`https://ueh-vpp-app.web.app` và `https://ueh-vpp-app.firebaseapp.com` chỉ chuyển hướng sang Vercel (cấu hình ở `firebase.json`). Cập nhật bằng `npx firebase-tools deploy --only hosting`.
