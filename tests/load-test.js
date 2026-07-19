import http from "k6/http";
import { sleep, check } from "k6";

// Cấu hình bài test
export const options = {
    vus: 1,          // 50 người dùng ảo cùng lúc
    duration: "30s", // Chạy trong 30 giây
};

export default function () {

    // Gửi request đến API
    const response = http.get(
        "http://localhost:8080/api/products"
    );

    // Kiểm tra kết quả trả về
    check(response, {
        "Status is 200": (r) => r.status === 200,
        "Response time < 500ms": (r) => r.timings.duration < 500,
    });

    // Nghỉ 1 giây trước khi gửi request tiếp theo
    sleep(1);
}