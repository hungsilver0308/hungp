# hungp-server

Máy chủ backend của hungp (Võ Lâm Idle): tài khoản, lưu đám mây, chat thế giới, bảng xếp hạng, WebSocket.
Nhánh này chỉ chứa phần máy chủ, để Render build nhẹ (không kéo theo ảnh/âm thanh của game).

- Render: Node, build `npm ci --omit=dev`, start `npm start`, health check `/api/db-status`.
- Biến môi trường: `MONGODB_URI` (chuỗi kết nối MongoDB Atlas). Thiếu biến này, dữ liệu chỉ nằm trong
  `data/db.json` và mất khi máy chủ khởi động lại.
- Game tĩnh chạy trên Cloudflare Pages (hungp.pages.dev); `_worker.js` chuyển `/api/*` và WebSocket về máy chủ này.
