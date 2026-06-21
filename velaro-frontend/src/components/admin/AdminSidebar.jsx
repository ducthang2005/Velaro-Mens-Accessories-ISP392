import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Link as LinkIcon, ShieldCheck } from 'lucide-react';

export default function AdminSidebar() {
  const location = useLocation();

  const menuItems = [
    { name: 'Tổng quan', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Nhân sự', path: '/admin/accounts', icon: Users },
    { name: 'Tích hợp', path: '/admin/integrations', icon: LinkIcon },
    { name: 'Nhật ký bảo mật', path: '/admin/security-logs', icon: ShieldCheck },
  ];

  return (
    <div className="bg-[#0f0f0f] rounded-2xl p-6 border border-gray-800 shadow-2xl h-full sticky top-[100px]">
      <h3 className="text-gray-100 font-semibold mb-6 flex items-center uppercase tracking-widest text-xs">
        <LayoutDashboard size={16} className="mr-3 text-gray-400" />
        Menu Quản lý
      </h3>
      <div className="flex flex-col gap-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex items-center p-3 rounded-xl transition-all duration-300 w-full text-left ${
                isActive
                  ? "bg-white text-black shadow-lg"
                  : "bg-transparent text-gray-400 hover:bg-[#1a1a1a] hover:text-white"
              }`}
            >
              <div className={`p-2 rounded-lg transition-colors ${isActive ? "text-black" : "text-gray-500 group-hover:text-white"}`}>
                <Icon size={18} />
              </div>
              <span className={`font-medium ml-2 ${isActive ? "text-black" : "text-gray-400 group-hover:text-white"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
