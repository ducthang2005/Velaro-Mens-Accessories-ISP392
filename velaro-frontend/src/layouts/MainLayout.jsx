// 1. layouts/ (Tầng kiến trúc - Cái khung)
// Đây là các "khuôn mẫu" bao bọc toàn bộ nội dung của một nhóm trang. Nó quyết định cấu trúc chung của trang đó.
// Đặc điểm: Thường là các Component "cha" (Wrapper). Chúng nhận children (nội dung trang con) và render nó vào đúng vị trí.

// Ví dụ:
// MainLayout.jsx: Chứa Sidebar, Header, Footer. Nội dung trang sẽ nằm ở giữa.
// AuthLayout.jsx: Chỉ chứa một cái khung đơn giản ở giữa màn hình để hiển thị Form Login/Register.
// Mục đích: Khi bạn chuyển từ trang Home sang Profile, vì cả hai đều dùng MainLayout, React sẽ không cần tải lại Sidebar hay Footer, giúp ứng dụng mượt mà hơn.

import Navbar from '../components/layout/Navbar'

export default function MainLayout({ children }) {
    return (
        <>
            <Navbar />
            <div>{children}</div>
        </>
    )
}