# SayItRight – Hướng dẫn đưa lên mạng và bật đăng nhập

## A. Đưa lên mạng (5 phút)

1. Giữ nguyên **TẤT CẢ** tệp và thư mục con trong cùng một thư mục gốc:
   - `index.html`, `manifest.json`, `sw.js`, `netlify.toml`
   - `css/` (`main.css`, `animations.css`)
   - `js/` (`app.js`, `config/`, `data/`, `services/`, `modules/`)
   - `images/` (`icon-192.png`, `icon-512.png`, `lessons/unit1.jpg` … `unit5.jpg`)
   - `audio/` (48 file `.mp3` cắt từ file âm thanh của sách, Unit 1–4)
   - `netlify/functions/unit5Debate.js` (nếu triển khai kèm đối đáp Gemini qua Netlify CLI)
2. Vào https://app.netlify.com/drop rồi kéo thả **CẢ THƯ MỤC** vào (nếu chỉ dùng tính năng tĩnh; nếu có dùng Unit 5 Gemini thì xem mục G để deploy qua Netlify CLI).
3. Nhận link dạng `ten-gi-do.netlify.app`. Mở bằng Chrome/Edge (Android, máy tính) hoặc Safari (iPhone).
4. Cài như app:
   - **Android:** Chrome → menu ba chấm → *Cài đặt ứng dụng*.
   - **iPhone:** Safari → nút Chia sẻ → *Thêm vào Màn hình chính*.
5. Khi sửa file và cập nhật lại site, nếu máy người dùng chưa nhận bản mới, hãy tăng số phiên bản `CACHE` trong `sw.js` (ví dụ `sayitright-v54` → `sayitright-v55`) và `APP_VERSION` trong `js/app.js`. Service worker chỉ tải trước giao diện, mã nguồn và ảnh bài học; các file âm thanh `.mp3` được lưu vào bộ nhớ đệm khi người học mở bài có sử dụng chúng để tránh tải nặng lúc cài app.

---

## B. Đăng nhập Google / Facebook (cần làm một lần, miễn phí ở mức dùng nhỏ)

Chưa làm mục này thì app vẫn chạy với **tài khoản trong máy** (dữ liệu chỉ lưu trên thiết bị đó, không đồng bộ).

1. Vào https://console.firebase.google.com → **Add project**.
2. Vào **Build → Authentication → Get started → Sign-in method**:
   - **Bật Google:** bật Enable và chọn email hỗ trợ, rồi bấm Save.
   - **Bật Facebook:** tạo ứng dụng tại https://developers.facebook.com, thêm sản phẩm *Facebook Login*, chép App ID và App Secret vào Firebase, rồi chép *OAuth redirect URI* mà Firebase đưa ra dán vào *Facebook Login → Settings → Valid OAuth Redirect URIs*. Chuyển ứng dụng Facebook sang chế độ **Live**.
3. Vào **Authentication → Settings → Authorized domains → Add domain**:
   - Dán tên miền Netlify của bạn (ví dụ `ten-gi-do.netlify.app`, không kèm `https://`).
   - Khi phát triển trên máy tính, hãy mở bằng **`http://localhost:<port>`** (mặc định `localhost` đã có sẵn trong Authorized domains; tránh dùng `127.0.0.1` nếu chưa thêm).
4. Vào **Build → Firestore Database → Create database**. Mở tab **Rules**, dán đoạn sau rồi bấm **Publish**:

   ```firestore
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /users/{uid} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```

5. Vào **Project settings (⚙️) → Your apps** → thêm **Web app (`</>`)** → chép đối tượng `firebaseConfig`.
6. Mở file `js/config/firebase-config.js`, cập nhật đối tượng `window.FIREBASE_CONFIG`:

   ```js
   window.FIREBASE_CONFIG = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     appId: "...",
   };
   ```

7. Deploy lại thư mục lên Netlify. Từ giờ nút Google/Facebook sẽ hoạt động và chuỗi ngày học, điểm, kết quả test được lưu theo tài khoản, đồng bộ giữa các thiết bị.

---

## C. Giọng đọc tự nhiên

- App tự chọn giọng tiếng Anh tự nhiên nhất mà thiết bị có, giọng nam và nữ khác nhau.
- Tự nhiên nhất: **Microsoft Edge** (giọng *Natural*, miễn phí). Chrome có giọng Google. Trên iPhone: *Cài đặt → Trợ năng → Nội dung đã đọc → Giọng nói*, tải giọng *Premium/Enhanced*.
- Có thể đổi giọng ở mục **Giọng đọc** trong tab **Lớp 11**.

---

## D. Lưu ý sử dụng

- Nhận diện giọng nói chỉ chạy trên **HTTPS** (Netlify tự cấp) hoặc **`http://localhost`**, cần cho phép micro và có Internet. Không mở trực tiếp file `index.html` từ ổ cứng (`file://`).
- Trên điện thoại, hãy mở link trực tiếp bằng **Safari** mới nhất (iPhone/iPad) hoặc **Chrome** mới nhất (Android), không mở trang bên trong Zalo/Facebook. Một số trình duyệt/PWA không hỗ trợ Web Speech API; app sẽ báo rõ nếu không thể nhận diện giọng nói.
- Nếu bấm nghe mà không có tiếng: tăng âm lượng media, tắt chế độ im lặng/Focus nếu thiết bị chặn tiếng, chạm lại nút nghe và kiểm tra kết nối mạng. Trên iPhone, kiểm tra công tắc im lặng và Bluetooth/tai nghe đang chọn đúng thiết bị phát.
- Bài test nhận diện từng câu riêng để tránh một số điện thoại tự ngắt micro giữa các câu. Nên dùng tai nghe và nơi yên tĩnh. Trên điện thoại, trình duyệt có thể không cho vừa nhận diện lời nói vừa phân tích âm thanh; các tiêu chí ngữ điệu, trọng âm, nhịp điệu có thể hiển thị *"chưa đo được"*. Muốn đo đầy đủ các tiêu chí này, ưu tiên Chrome/Edge trên máy tính.
- Kết quả test là ước lượng tự động, không thay thế đánh giá của giáo viên.

---

## E. Âm thanh thu sẵn và Nói tự do

- **Tab Lớp 11 → Hội thoại** của Unit 1–4 phát giọng thu âm của sách (đã cắt từng câu, tự động căn theo khoảng lặng). Unit 5 chưa có file âm thanh nên dùng giọng máy. Có thể tắt/bật ở mục **Giọng đọc**.
- **Tab Lớp 11 → Nói tự do:** nhắn một câu bất kỳ rồi đọc, hoặc nói tự do; phần chấm điểm và nhận xét theo chủ đề chạy trên máy. Riêng **Unit 5 → Mini-debate** có thể đối đáp bằng Gemini khi đã triển khai Netlify Function theo mục G.

---

## F. Nếu vẫn nghe giọng máy ở hội thoại Unit 1–4

1. Mở tab **Lớp 11 → Hội thoại**. Dòng trạng thái dưới tiêu đề phải ghi *"Đang dùng giọng thu âm của sách: 12/12 câu sẵn sàng"* và mỗi câu có biểu tượng 🎙️.
2. Nếu thấy cảnh báo màu đỏ: website đang thiếu thư mục con `audio/` hoặc file `js/data/audio-clips.js`. Hãy deploy lại **CẢ** thư mục dự án (không kéo từng file lẻ).
3. Mở mục **Giọng đọc → Kiểm tra âm thanh** để xem chẩn đoán chi tiết (phiên bản app, có `js/data/audio-clips.js` không, tải được file mp3 không, phát thử được không).
4. Đóng hẳn app/tab rồi mở lại (hoặc `Ctrl + F5` / `Cmd + Shift + R`) để tải bản mới nhất; phiên bản app hiển thị khi bấm vào ảnh đại diện góc phải.

---

## G. Bật đối đáp Gemini cho Unit 5 (Netlify, không cần Firebase Blaze)

- Backend chạy bằng **Netlify Functions** (`netlify/functions/unit5Debate.js`). Firebase Authentication vẫn dùng để đăng nhập; Function kiểm tra Firebase ID token trước khi gọi Gemini. **Không** đặt Gemini API key trong mã trình duyệt.
- Tạo Gemini API key tại https://aistudio.google.com/app/apikey. Nếu key từng bị lộ, hãy xóa key đó và chỉ dùng key mới. Không gửi key qua chat hoặc commit vào mã nguồn.
- Trong Netlify: **Site configuration → Environment variables → Add variable**:
  - **Key:** `GEMINI_API_KEY`
  - **Value:** dán Gemini API key mới
  - Lưu biến cho Functions/runtime. Nếu vừa thêm hoặc đổi biến, deploy lại site để áp dụng.
- Cài Netlify CLI và deploy từ thư mục dự án:

  ```bash
  npm install -g netlify-cli
  netlify login
  netlify link
  netlify deploy --prod
  ```

- Không dùng Netlify Drop để cập nhật riêng file tĩnh nếu muốn dùng Mini-debate; phải deploy bằng Netlify CLI (hoặc kết nối Git) để đóng gói cả thư mục `netlify/functions`. Cấu hình deploy nằm trong `netlify.toml`.
- Firebase project có thể giữ gói Spark; không cần chạy `firebase deploy`. Đăng nhập Google/Facebook vẫn cần bật provider và thêm domain Netlify vào **Firebase Authentication → Authorized domains**.

---

## H. Nói chậm / chấm quá sớm

- App chờ bạn im lặng đủ lâu (mặc định 3 giây) rồi mới chấm, và ghép các đoạn bạn ngắt nghỉ giữa chừng thành một câu. Áp dụng cho Luyện nói, Shadowing, Pronunciation, Nói tự do và Bài test.
- Đổi thời gian chờ: bấm ảnh đại diện góc phải → **Chờ khi bạn ngừng nói** (2 / 3 / 4,5 / 6 giây).
- Nói xong sớm thì bấm lại nút micro (hoặc nút **Nói xong** khi shadowing) để chấm ngay.

---

## I. Tính năng AI trong phần Pronunciation (Lớp 11 → Pronunciation)

- **Unit 1:** *Work in pairs* (đóng vai Nam/Mark, AI kiểm tra dạng yếu `/həv/` → mạnh `/hæv/`) + *Free Talk* (`Can/Could/Do/Does`).
- **Unit 2:** *Work in pairs A–B*, AI kiểm tra bạn nói `We'll` tự nhiên hay `We will`.
- **Unit 4:** bài 1 gạch/vuốt chữ bị nuốt + nghe *Careful/Fast* + đếm âm tiết; bài 2 chấm nuốt âm trong câu, bôi sáng từ mục tiêu; so sánh *Careful vs Fast* có sóng âm.
- **Unit 5:** bài gạch chân trọng âm (bước 2: đọc to kiểm chứng), *Sentence Stress Analyzer*, *Rhythm & Pitch Contour Graph*; *Mini-debate* đối đáp Gemini (cần cấu hình Netlify Function).
- Các tính năng này cũng có ở tab **Nói tự do**. Kết quả là ước lượng tự động.
