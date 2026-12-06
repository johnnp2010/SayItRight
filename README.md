# SayItRight – Ứng dụng luyện phát âm tiếng Anh

**SayItRight** là ứng dụng web (PWA) hỗ trợ luyện phát âm tiếng Anh (đặc biệt theo chương trình Tiếng Anh 11 – *Global Success* Unit 1–5): luyện nói từng câu, shadowing hội thoại với giọng thu âm gốc của sách, bài tập *Pronunciation*, nói tự do / mini-debate với Gemini, bài test phát âm 6 tiêu chí theo thang Ma (2015) và bảng theo dõi tiến độ học.

## Cấu trúc thư mục

```text
SayItRight/
├── index.html                  # Giao diện chính của ứng dụng
├── manifest.json               # Cấu hình PWA
├── sw.js                       # Service Worker lưu cache offline
├── netlify.toml                # Cấu hình triển khai Netlify & Functions
├── README.md                   # Tổng quan dự án và cách chạy nhanh
├── .editorconfig               # Quy ước định dạng mã nguồn chung
├── .gitignore                  # Các tệp/thư mục bỏ qua khi commit Git
├── .vscode/
│   └── settings.json           # Cấu hình Live Server chạy trên localhost
├── docs/
│   └── HUONG-DAN.md            # Hướng dẫn chi tiết triển khai, Firebase, Netlify, giọng đọc
├── css/
│   ├── main.css                # CSS giao diện chính (sáng/tối, responsive)
│   └── animations.css          # Chuyển động và giao diện nút hướng dẫn ⓘ
├── images/
│   ├── icon-192.png            # Biểu tượng PWA 192×192
│   ├── icon-512.png            # Biểu tượng PWA 512×512
│   └── lessons/                # Ảnh minh họa bài học Unit 1–5
├── audio/                      # 48 file mp3 hội thoại cắt sẵn (Unit 1–4)
├── js/
│   ├── config/
│   │   └── firebase-config.js  # Cấu hình dự án Firebase (Auth + Firestore)
│   ├── data/
│   │   ├── lessons.js          # Dữ liệu hội thoại Unit 1–5
│   │   ├── audio-clips.js      # Ánh xạ từng câu hội thoại sang file mp3
│   │   └── rubric.js           # Thang đánh giá phát âm 6 tiêu chí (Ma, 2015)
│   ├── services/
│   │   ├── auth.js             # Đăng nhập Google/Facebook, đồng bộ Firestore, gọi API debate
│   │   ├── voice.js            # Phát clip thu âm & giọng đọc TTS tự nhiên
│   │   ├── recorder.js         # Thu âm & nhận diện giọng nói (Web Speech + Web Audio)
│   │   ├── analysis.js         # Phân tích cao độ, năng lượng, nhịp điệu
│   │   └── features.js         # Phân tích nối âm, nuốt âm, dạng yếu/mạnh, trọng âm
│   ├── modules/
│   │   ├── test.js             # Tab Bài test phát âm đầu vào
│   │   ├── pron.js             # Chế độ luyện Pronunciation theo từng Unit
│   │   ├── talk.js             # Chế độ Nói tự do & Mini-debate
│   │   └── guide.js            # Hệ thống nút chú thích ⓘ theo ngữ cảnh
│   └── app.js                  # Điểm khởi chạy chính (Luyện nói, Shadowing, Tiến độ)
└── netlify/
    └── functions/
        └── unit5Debate.js      # Backend Netlify Function gọi Gemini cho Unit 5 Mini-debate
```

## Chạy thử trên máy (Local)

Không mở trực tiếp file `index.html` bằng giao thức `file://` vì Web Speech API và Firebase Auth không hỗ trợ. Hãy chạy qua local server:

- **VS Code Live Server:** mở thư mục dự án và bấm **Go Live** (dự án đã đặt sẵn `.vscode/settings.json` để mở bằng `http://localhost:5500` thay vì `127.0.0.1`, tương thích ngay với Firebase Authorized domains).
- **Hoặc dùng terminal:**

  ```bash
  python3 -m http.server 8080
  # Mở trình duyệt tại http://localhost:8080
  ```

- **Chạy kèm Netlify Functions (cho Mini-debate Unit 5):**

  ```bash
  netlify dev
  ```

## Triển khai & cấu hình chi tiết

Xem hướng dẫn đầy đủ tại [docs/HUONG-DAN.md](docs/HUONG-DAN.md), bao gồm:

- Đưa ứng dụng lên Netlify và cài như PWA trên điện thoại.
- Cấu hình Firebase Authentication (Google / Facebook), Authorized domains và Firestore Rules tại `js/config/firebase-config.js`.
- Cấu hình `GEMINI_API_KEY` và deploy Netlify Function cho Unit 5 Mini-debate.
- Xử lý các lỗi thường gặp về micro, giọng đọc và âm thanh thu sẵn.

## Quy ước mã nguồn

- Thụt lề `2 spaces`, kết thúc dòng `LF`, mã hóa `UTF-8` (khai báo trong `.editorconfig`).
- Khi cập nhật tệp tĩnh để deploy mới, tăng phiên bản `CACHE` trong `sw.js` và `APP_VERSION` trong `js/app.js` để trình duyệt người dùng tự làm mới cache.
