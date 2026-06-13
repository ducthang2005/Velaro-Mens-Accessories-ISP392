import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Link as LinkIcon, ShieldCheck, Database, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminSidebar() {
  const location = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    { name: 'Tổng quan', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Nhân sự nội bộ', path: '/admin/accounts', icon: Users },
    { name: 'Cấu hình tích hợp', path: '/admin/integrations', icon: LinkIcon },
    { name: 'Nhật ký bảo mật', path: '/admin/security-logs', icon: ShieldCheck },
    { name: 'Sao lưu hệ thống', path: '/admin/backups', icon: Database },
  ];

  return (
    <div className="w-64 min-h-screen bg-[#1a1a1a] text-white flex flex-col shadow-xl">
      {/* Logo Area */}
      <div className="h-20 flex items-center justify-center border-b border-[#333333]">
        <h1 className="text-2xl font-serif tracking-widest text-[#d4af37]">VELARO</h1>
        <span className="ml-2 text-xs uppercase tracking-wider text-gray-400 font-sans mt-1">Admin</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-[#d4af37]/10 text-[#d4af37]'
                  : 'text-gray-400 hover:bg-[#333333] hover:text-white'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-[#d4af37]' : ''} />
              <span className="font-medium text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Area / Logout */}
      <div className="p-4 border-t border-[#333333]">
        <button
          onClick={logout}
          className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-gray-400 hover:bg-red-500/10 hover:text-red-500 transition-all duration-200"
        >
          <LogOut size={20} />
          <span className="font-medium text-sm">Đăng xuất</span>
        </button>
      </div>
    </div>
  );
}
