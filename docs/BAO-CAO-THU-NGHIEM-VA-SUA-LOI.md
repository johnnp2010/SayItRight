# Quá trình thử nghiệm và điều chỉnh sản phẩm – SayItRight

| Lỗi phát hiện khi thử nghiệm | Cách xử lý |
|---|---|
| **1. Máy bị đơ, ngắt giữa chừng khi thu âm** | Hủy phiên cũ trước khi thu mới; thêm nút dừng chủ động; trên iOS chuyển thu từng lượt và tự ghép câu. |
| **2. Không bật được micro / không thu được tiếng** | Cảnh báo chuyển sang Safari/Chrome khi mở trong Messenger/Zalo; cấp quyền micro (`Permissions-Policy`) và báo lỗi khi mic im lặng. |
| **3. Điện thoại không đo được âm nhấn khi nói** | Mở nhận diện lời nói trước rồi bật đo sóng âm, tắt tự cân bằng âm lượng (`autoGainControl`) để giữ đúng lực nhấn; thêm nút đo âm thanh dự phòng nếu thiết bị khóa mic song song. |
| **4. Mất tiếng giọng đọc mẫu / giọng AI trên điện thoại** | Mở khóa audio ngay lần chạm đầu; ưu tiên giọng cài sẵn trên máy, bắt lỗi giọng im lặng để tự đổi giọng dự phòng; bỏ cache `.mp3` để iOS phát ổn định. |
| **5. Đẩy bản mới lên web nhưng điện thoại vẫn chạy bản cũ** | Đổi Service Worker sang ưu tiên tải mạng trước (*Network-First*), tắt cache file chính và tăng mã phiên bản sau mỗi lần sửa. |
| **6. Unit 1 đọc nặng *Can I…* vẫn chấm đúng; trùng câu hỏi** | Tách độ lớn âm thanh khỏi ngữ điệu cuối câu để so với từ nội dung và giới hạn điểm nếu đọc nặng; bỏ phần Free Talk thừa ở Pronunciation và đổi mới bộ câu hỏi Unit 1 Nói tự do. |
| **7. Unit 3 (Nói tự do) đọc không nối âm vẫn được 100 điểm** | Hạ ngưỡng bắt khoảng ngắt giữa hai từ xuống 55ms, kiểm tra sụt âm lượng tại điểm nối và không chấm 100 điểm khi chưa đo được sóng âm. |
| **8. Unit 4 chưa nuốt âm vẫn báo đã nuốt; đặt nhầm tab** | Hạ ngưỡng phát hiện âm yếu `/ə/`, giữ nguyên khung thời gian từ và kiểm tra tốc độ đọc; chuyển 5 mục luyện nuốt âm về đúng Pronunciation Unit 4 và tăng Speed Interview lên 8 giây. |
| **9. Unit 5 bị dính chữ ở biểu đồ; thiếu đánh giá ngữ pháp** | Tự tách nhãn từ thành nhiều hàng có đường nối khi câu dài, hỗ trợ vuốt ngang trên điện thoại và đưa chú giải xuống dưới; bổ sung bộ kiểm tra ngữ pháp chi tiết sau khi đọc. |
| **10. Mini-debate (Unit 5) treo hoặc báo thiếu API trên Vercel** | Thêm timeout 10–20 giây, bổ sung backend tương thích cho cả Vercel lẫn Netlify và cấu hình biến môi trường `GEMINI_API_KEY` trên Vercel. |
| **11. Giao diện còn chú thích thừa ở Pronunciation, bố cục chưa gọn** | Xóa các chú thích thừa ở Pronunciation, sắp xếp lại bố cục 2 cột trên laptop và tối ưu hiển thị trên điện thoại. |
