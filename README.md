# MedAI Playbook — Landing Page Bán Sản Phẩm Số (0 Đồng)

Dự án thực hành **Chặng 2 (Mốc 2)** — Xây dựng trang bán sản phẩm số đầu tay chuẩn thẩm mỹ `design-taste-frontend` (`taste-skill`), chạy tĩnh siêu nhanh không cần build step.

## Cấu trúc file
- `index.html`: Nội dung Landing Page 7 phần chuẩn chuyển đổi + Form kết nối Formspree.
- `styles.css`: Thiết kế Editorial Clinical, font tiếng Việt `Be Vietnam Pro` + `Newsreader`, Responsive PC/Mobile.
- `script.js`: Xem thử & sao chép 3 Prompt thật ngay trên trang, tự chọn gói trong Form, gửi AJAX qua Formspree.

## 3 bước đưa lên mạng Live HTTPS 0 đồng
1. **Gắn Formspree:** Tạo form miễn phí tại `https://formspree.io` → thay `YOUR_FORM_ID` trong `index.html` bằng Endpoint thật của anh.
2. **Đẩy lên GitHub:** `git init` → `git add .` → `git commit -m "Initial MedAI Playbook landing page"` → push lên repo GitHub mới.
3. **Deploy Vercel:** Vào `https://vercel.com` (gói Hobby 0đ) → **Add New Project** → Import repo GitHub → bấm **Deploy** lấy link HTTPS!
