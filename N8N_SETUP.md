# Thiết lập n8n cho Love Reminder

## Chuẩn bị

Bạn cần URL Vercel, ví dụ `https://love.example.com`, và cùng một `N8N_SECRET` đã cấu hình trên Vercel. Chọn timezone workflow là `Asia/Ho_Chi_Minh`. Không đặt secret trong query string hoặc body.

API automation:

```http
POST https://YOUR_DOMAIN/api/automation/reminder
Authorization: Bearer YOUR_N8N_SECRET
Content-Type: application/json

{"type":"morning","weather":{"temperature":28,"rainProbability":75,"condition":"Rain"}}
```

Server xác thực secret rồi gửi Web Push. n8n có thể truyền trường `message`; nếu không truyền, server chọn một mẫu có sẵn thay đổi theo ngày.

## Workflow Morning — 07:30

1. Tạo workflow **Love · Morning**.
2. Thêm **Schedule Trigger** → mỗi ngày → 07:30, timezone `Asia/Ho_Chi_Minh`.
3. Thêm **HTTP Request · Weather**:
   - Method: GET
   - URL: `https://YOUR_DOMAIN/api/weather`
   - Query `city`: `Ho Chi Minh City`
   - Response: JSON
4. Thêm **Set/Edit Fields** tạo body:
   - `type`: `morning`
   - `weather.temperature`: `{{$json.temperature}}`
   - `weather.rainProbability`: `{{$json.rainProbability}}`
   - `weather.condition`: `{{$json.condition}}`
5. Thêm **HTTP Request · Send Reminder**:
   - Method: POST
   - URL: `https://YOUR_DOMAIN/api/automation/reminder`
   - Header `Authorization`: `Bearer YOUR_N8N_SECRET`
   - Send body as JSON; dùng object từ bước 4.
   - Options → Retry On Fail: bật, 2 lần, cách 30 giây.
6. Execute workflow thủ công, xác nhận iPhone nhận push, rồi Activate.

API đã đưa dữ liệu mưa vào prompt nên lời nhắn morning tự nhắc áo mưa khi phù hợp.

## Workflow Rain — 07:45, chỉ gửi khi mưa

Luồng: `Schedule 07:45 → Weather → IF → Automation API`.

Sau Weather, thêm node **IF**: `{{$json.rainProbability}}` is greater than or equal to `50`. Nhánh true gọi automation như trên với `type: rain`. Nhánh false kết thúc, không gửi. Thay 50 theo rain threshold trong app; vì không có server storage, cần cập nhật cả node IF khi thay đổi threshold.

## Work, Home và Bedtime

Nhân bản workflow Morning và đổi Schedule/body:

| Workflow | Giờ | `type` |
|---|---:|---|
| Going to work | 08:00 | `work` |
| Going home | 17:30 | `home` |
| Bedtime | 22:30 | `bedtime` |

Các workflow này có thể bỏ node Weather và gọi thẳng automation API với `{ "type": "work" }`, v.v. API sẽ chọn ý chính đúng context và AI rewrite mỗi lần.

## Custom reminder

Custom reminder trong UI được lưu local để bạn quản lý dễ dàng, không tự đồng bộ sang n8n. Tạo Schedule Trigger theo giờ mong muốn, sau đó gọi `/api/automation/reminder` với một `type` chuẩn gần nhất và trường `message`, ví dụ:

```json
{"type":"morning","message":"Nhớ uống nước nha bé 💧","tone":"Caring"}
```

## Xử lý lỗi và an toàn

- 401: secret sai/thiếu. Kiểm tra header Bearer và env Vercel, sau đó redeploy.
- 503 + subscription: cập nhật `PUSH_SUBSCRIPTION_JSON` từ Settings.
- 503 + VAPID: kiểm tra đúng cặp key.
- Weather 502: kiểm tra `WEATHER_API_KEY`/tên thành phố; cấu hình nhánh error trong n8n để vẫn gửi lời nhắc thường nếu muốn.
- Chatbot Groq không tham gia luồng nhắc tự động; lỗi chatbot không ảnh hưởng n8n.
- Không log `Authorization`, VAPID private key, subscription JSON hoặc Groq key.
- Đặt timeout HTTP 30 giây. Có thể thêm Error Trigger gửi cảnh báo cho chính bạn.

Sau khi test từng workflow bằng **Execute Workflow**, chỉ Activate một bản để tránh gửi trùng.
