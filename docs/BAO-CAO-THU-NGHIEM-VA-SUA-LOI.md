# Quá trình thử nghiệm và điều chỉnh sản phẩm – SayItRight

| Lỗi phát hiện khi thử nghiệm | Cách xử lý |
|---|---|
| **1. Máy bị đơ, ngắt giữa chừng khi thu âm** | Hủy phiên cũ trước khi thu mới; thêm nút dừng chủ động; trên iOS chuyển thu từng lượt và tự ghép câu. |
| **2. Không bật được micro / không thu được tiếng** | Cảnh báo chuyển sang Safari/Chrome khi mở trong Messenger/Zalo; cấp quyền micro (`Permissions-Policy`) và báo lỗi khi mic im lặng. |
| **3. Mất tiếng giọng đọc mẫu / giọng AI trên điện thoại** | Mở khóa audio ngay lần chạm đầu; ưu tiên giọng cài sẵn trên máy và tự đổi giọng dự phòng nếu lỗi; bỏ cache `.mp3` để iOS phát ổn định. |
| **4. Đẩy bản mới lên web nhưng điện thoại vẫn chạy bản cũ** | Đổi Service Worker sang ưu tiên tải mạng trước (*Network-First*), tắt cache file chính và tăng mã phiên bản sau mỗi lần sửa. |
| **5. Unit 1 (Pronunciation) đọc nặng *Can I…* vẫn chấm đúng** | Tách độ lớn âm thanh khỏi ngữ điệu cuối câu; so trực tiếp lực nhấn trợ động từ với từ nội dung và giới hạn điểm nếu đọc nặng. |
| **6. Unit 3 (Nói tự do) đọc không nối âm vẫn được 100 điểm** | Hạ ngưỡng bắt khoảng ngắt giữa hai từ xuống 55ms, kiểm tra sụt âm lượng tại điểm nối và không chấm 100 điểm khi chưa đo được sóng âm. |
| **7. Unit 4 (Pronunciation) chưa nuốt âm vẫn báo đã nuốt** | Hạ ngưỡng phát hiện âm yếu `/ə/`, giữ nguyên khung thời gian từ và kiểm tra thêm tốc độ đọc. |
| **8. Unit 5 (Nói tự do) bị dính chữ ở biểu đồ** | Tự tách nhãn từ thành nhiều hàng có đường nối khi câu dài, hỗ trợ vuốt ngang trên điện thoại và đưa chú giải xuống dưới. |
| **9. Mini-debate (Unit 5) treo khi mạng yếu hoặc chạy trên Vercel** | Thêm timeout 10–20 giây, báo rõ khi mất mạng và bổ sung backend tương thích cho cả Vercel lẫn Netlify. |
| **10. Giao diện còn chú thích thừa ở Pronunciation, bố cục chưa gọn** | Xóa các chú thích thừa ở Pronunciation, sắp xếp lại bố cục 2 cột trên laptop và tối ưu hiển thị trên điện thoại. |
