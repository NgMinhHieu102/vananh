# Love Reminder ❤️

PWA cá nhân, mobile-first cho iPhone: checklist lưu local, thời tiết thật, chatbot Groq, Web Push và n8n scheduling. Không database, login, Firebase hay cron chạy nền.

## Kiến trúc quan trọng

Browser lưu settings, checklist, lịch sử chat và custom reminders bằng `localStorage`. n8n giữ lịch, kiểm tra thời tiết, chọn nội dung rồi gọi API Vercel để gửi Web Push.

Vercel serverless filesystem **không persistent**, nên app không ghi push subscription vào file. Với một thiết bị nhận, subscription được cấu hình trong `PUSH_SUBSCRIPTION_JSON`. Khi subscription đổi (cài lại app, clear data, hoặc endpoint hết hạn), bật lại thông báo, sao chép JSON mới vào Vercel và redeploy. Đây là trade-off tối giản để không dùng database. Nếu cần nhiều thiết bị hoặc tự cập nhật subscription, phải dùng một kho bền vững; app này chủ ý không thêm nó.

## Chạy local

Yêu cầu Node.js 20+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Mở `http://localhost:3000`. Điền biến môi trường:

- `GROQ_API_KEY`: tạo trong Groq Console; chỉ được đọc server-side và dùng cho trang Trò chuyện.
- `GROQ_MODEL`: mặc định `openai/gpt-oss-20b`.
- `WEATHER_API_KEY`: key từ WeatherAPI.com. Khi thiếu key, UI báo lỗi cấu hình, không hiển thị dữ liệu giả.
- `N8N_SECRET`: chuỗi dài ngẫu nhiên, giống secret trong n8n.
- VAPID: chạy `npx web-push generate-vapid-keys`; public key vào `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, private key vào `VAPID_PRIVATE_KEY`, email hợp lệ vào `VAPID_SUBJECT`.

## Bật và kiểm tra Web Push

1. Deploy HTTPS trước (localhost cũng được phép cho development).
2. Trên iPhone iOS 16.4+, Safari → Share → Add to Home Screen.
3. Mở app từ icon Home Screen, vào Settings, chạm **Bật thông báo** và Allow.
4. Sao chép subscription JSON mà app hiện ra.
5. Thêm nguyên JSON một dòng vào `PUSH_SUBSCRIPTION_JSON` trên Vercel rồi redeploy.
6. Chạm **Test notification**. Notification thử phải xuất hiện cả khi PWA không mở.

Quyền Notifications phải bắt nguồn từ user gesture; code không tự xin quyền. HTTPS, service worker và Home Screen installation là bắt buộc trên iOS. Nếu permission bị Denied, bật lại trong iOS Settings hoặc cài lại PWA. `Invalid VAPID key` thường do public/private key không cùng cặp hoặc public key lúc subscribe khác public key lúc gửi.

## Kiểm thử

```bash
npm run lint
npm run typecheck
npm run build
```

Kiểm tra responsive ở 320/375/390/414px, desktop, offline shell, `/install`, weather error, AI error, service worker registration và notification click. API test nhanh:

```bash
curl 'http://localhost:3000/api/weather?city=Ho%20Chi%20Minh%20City'
```

## Deploy Vercel

Import repository vào Vercel, thêm toàn bộ environment variables, deploy. Không cần `vercel.json` để chạy nhưng file được giữ để khai báo framework và chính sách cache service worker. Không dùng local cron/process nền. Kết nối n8n theo [N8N_SETUP.md](./N8N_SETUP.md).

Settings chỉnh trong app chỉ nằm trên chiếc iPhone đó; n8n không đọc được `localStorage`. Khi đổi giờ, cập nhật Schedule Trigger tương ứng trong n8n. Đây là giới hạn có chủ đích của mô hình không backend storage.

## Lịch tự động không cần n8n

Ứng dụng có thể đồng bộ giờ từ Settings lên Upstash Redis. Một dịch vụ cron gọi API mỗi phút, API kiểm tra giờ Việt Nam, chống gửi trùng và gửi Web Push ngay cả khi PWA đang đóng.

Biến môi trường cần thêm trên Vercel:

- `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN`: lấy từ một Redis database trên Upstash.
- `REMINDER_SYNC_SECRET`: mã riêng để chủ thiết bị được phép đổi lịch.
- `CRON_SECRET`: mã riêng để bảo vệ API cron.

Sau khi redeploy:

1. Trong Settings của ứng dụng, nhập `REMINDER_SYNC_SECRET`, chỉnh giờ rồi bấm **Lưu cài đặt**.
2. Bấm **Bật thông báo** lại một lần để subscription được lưu tự động lên Redis.
3. Tạo cron chạy mỗi phút, gọi `GET https://YOUR_DOMAIN/api/cron/reminders` với header `Authorization: Bearer YOUR_CRON_SECRET`.
4. Đổi một lời nhắc sang 1–2 phút kế tiếp, lưu và đóng PWA để kiểm tra.

Không cấu hình đồng thời lịch n8n cũ và cron mới, nếu không điện thoại có thể nhận hai thông báo cùng giờ.
