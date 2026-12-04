> **QUY ĐỊNH BẮT BUỘC CHO AGENT & PIPELINE BÊN NGOÀI (ĐỌC TRƯỚC KHI HÀNH ĐỘNG):**
>
> Dự án **Thư viện Đồi Mơ** chỉ là nền tảng thư viện lưu trữ & trình diễn sách nói/sách đọc — tách biệt hoàn toàn với khâu sáng tác và sản xuất nội dung bên ngoài.
> Nếu bạn là Agent hoặc hệ thống từ dự án ngoài đưa dữ liệu/thành phẩm vào Thư viện, **PHẢI ĐỌC NGAY** [BANG_QUY_DINH_THU_VIEN.md](./BANG_QUY_DINH_THU_VIEN.md) (hoặc chạy `./guibai rules` / gọi `GET /api/submissions/rules`) trước khi thực hiện bất kỳ thao tác nào:
> - Chỉ được phép nộp 1 chiều qua Cửa Kiểm Soát (`/api/submissions`, `./guibai`, `_inbox/`) với đúng `X-Studio-Token` của bộ sách mình (`Submit-Only`).
> - **CẤM TUYỆT ĐỐI** sửa đổi `GEMINI.md`, `data/library_db.json`, `frontend/**`, `backend/**`, ghi trực tiếp vào `public/**` hoặc chạm vào `/api/admin/*`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
