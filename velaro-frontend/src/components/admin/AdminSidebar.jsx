import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Link as LinkIcon, ShieldCheck } from 'lucide-react';

export default function AdminSidebar() {
  const location = useLocation();

  const menuItems = [
    { name: 'Nhân sự', path: '/admin/accounts', icon: Users },
    { name: 'Nhật ký bảo mật', path: '/admin/security-logs', icon: ShieldCheck },
  ];

  return (
    <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl h-full sticky top-[100px]">
      <h3 className="text-textPrimary font-semibold mb-6 flex items-center uppercase tracking-widest text-xs">
        <LayoutDashboard size={16} className="mr-3 text-textSecondary" />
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
                  ? "bg-textPrimary text-primary shadow-lg"
                  : "bg-transparent text-textSecondary hover:bg-tertiary hover:text-textPrimary"
              }`}
            >
              <div className={`p-2 rounded-lg transition-colors ${isActive ? "text-primary" : "text-textMuted group-hover:text-textPrimary"}`}>
                <Icon size={18} />
              </div>
              <span className={`font-medium ml-2 ${isActive ? "text-primary" : "text-textSecondary group-hover:text-textPrimary"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
