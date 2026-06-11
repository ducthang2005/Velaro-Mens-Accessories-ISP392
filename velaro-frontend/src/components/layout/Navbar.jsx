// 2. components/layout/ (Tầng trang trí/nội thất - Các mảnh ghép)
// Đây là các thành phần nhỏ, độc lập nằm bên trong các /layouts.
// Đặc điểm: Là các Component chi tiết. Chúng không bao bọc ai cả, mà là các "phần tử" đứng một mình.

// Ví dụ: Navbar.jsx, Footer.jsx, SidebarItem.jsx, Breadcrumb.jsx.
// Mục đích: Để bạn có thể tái sử dụng chúng ở bất kỳ đâu. 
// Ví dụ: Navbar được dùng trong MainLayout, nhưng đôi khi bạn cũng muốn dùng một phần của nó trong một trang đặc biệt nào đó.
import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
    const navigate = useNavigate()
    const role = localStorage.getItem('role')
    const token = localStorage.getItem('token')

    const handleLogout = () => {
        localStorage.clear()
        navigate('/login')
    }

    return (
        <nav className="border-b shadow-sm bg-white">
            <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

                {/* Logo */}
                <Link to="/" className="text-xl font-bold">
                    Velaro
                </Link>

                {/* Menu */}
                <div className="flex items-center gap-6">

                    <Link to="/" className="hover:text-gray-600">
                        Home
                    </Link>

                    {/* chỉ khi chưa login */}
                    {!token && (
                        <>
                            <Link to="/login" className="hover:text-gray-600">
                                Login
                            </Link>
                            <Link to="/register" className="hover:text-gray-600">
                                Register
                            </Link>
                        </>
                    )}

                    {/* khi login */}
                    {token && (
                        <>
                            <span className="text-sm text-gray-500">
                                {role}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="bg-black text-white px-3 py-1 rounded"
                            >
                                Logout
                            </button>
                        </>
                    )}

                </div>
            </div>
        </nav>
    )
}