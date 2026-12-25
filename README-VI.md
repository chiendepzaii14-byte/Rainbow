# RAINBOW AI 🌈 — Hướng dẫn cài đặt

## Có gì trong bộ này?
- Website chat tiếng Việt, giao diện tương thích điện thoại và máy tính.
- Tính cách RAINBOW: thân thiện, hài hước; chuyên sâu về bóng đá và chính trị thế giới.
- API chạy phía máy chủ để không lộ khóa bí mật trong trình duyệt.

## Quan trọng về tài khoản và chi phí
- ChatGPT và OpenAI API là hai dịch vụ thanh toán riêng.
- API có thể phát sinh chi phí theo mức sử dụng.
- Nếu chủ website chưa đủ 18 tuổi, phụ huynh/người giám hộ cần quản lý tài khoản, API key và mọi thiết lập thanh toán.
- Không gửi API key cho người khác, không dán key vào `public/index.html`, không đăng key lên GitHub.

## Bước 1 — Chuẩn bị
Cần có:
1. Một tài khoản GitHub để lưu mã nguồn.
2. Một tài khoản Vercel để xuất bản website.
3. Người lớn quản lý tài khoản OpenAI API và khóa API (nếu sử dụng OpenAI API).

## Bước 2 — Đưa mã nguồn lên GitHub
1. Giải nén file ZIP này.
2. Tạo một repository mới trên GitHub.
3. Tải toàn bộ các tệp và thư mục trong `rainbow-ai` lên repository.
4. Để repository ở chế độ riêng tư nếu không muốn công khai mã nguồn. Không đưa bất kỳ khóa bí mật nào vào repository.

## Bước 3 — Xuất bản trên Vercel
1. Đăng nhập Vercel và chọn Add New → Project.
2. Kết nối repository GitHub vừa tạo.
3. Framework Preset: Other.
4. Nhấn Deploy.
5. Vercel sẽ cấp một địa chỉ dạng `ten-du-an.vercel.app` nếu tên còn trống.

## Bước 4 — Kết nối bộ não AI (người lớn thực hiện)
1. Người lớn tạo và quản lý API key trong OpenAI Platform.
2. Trong Vercel, mở Project → Settings → Environment Variables.
3. Thêm biến:
   - Name: `OPENAI_API_KEY`
   - Value: khóa API bí mật
4. Có thể thêm `OPENAI_MODEL` với giá trị model được phép dùng trong tài khoản API.
5. Lưu lại, sau đó vào Deployments và Redeploy để áp dụng.
6. Không bao giờ đặt khóa API trong mã HTML/JavaScript chạy ở trình duyệt.

Tài liệu chính thức:
- OpenAI API quickstart: https://developers.openai.com/api/docs/quickstart
- OpenAI API key safety: https://developers.openai.com/api/reference/overview
- Vercel Functions: https://vercel.com/docs/functions

## Bước 5 — Kiểm tra
Mở địa chỉ Vercel, thử hỏi:
- “RAINBOW, hãy giải thích luật việt vị.”
- “Phân tích vì sao các nước lớn cạnh tranh ảnh hưởng quốc tế.”

Nếu thấy thông báo chưa cấu hình API key, người quản lý cần kiểm tra biến môi trường `OPENAI_API_KEY` trong Vercel.

## Ghi chú
- Mẫu này là phiên bản khởi đầu; chưa có đăng nhập người dùng, cơ sở dữ liệu lưu lịch sử chat trên nhiều thiết bị, giới hạn lượt dùng theo tài khoản hoặc bộ lọc chống spam nâng cao.
- Nội dung AI có thể sai hoặc lỗi thời. Với tin bóng đá/chính trị mới nhất, cần bổ sung công cụ tra cứu nguồn tin.
- Nên đặt giới hạn sử dụng và theo dõi chi phí API trước khi chia sẻ website công khai.
