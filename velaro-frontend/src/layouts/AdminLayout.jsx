import React from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';

export default function AdminLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#f8f6f0] font-sans">
      {/* Sidebar cố định bên trái */}
      <AdminSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header/Topbar (Tùy chọn, có thể thêm sau) */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-8 shadow-sm shrink-0">
          <h2 className="text-xl font-semibold text-gray-800 font-serif">Hệ thống Quản trị</h2>
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 rounded-full bg-[#d4af37] text-white flex items-center justify-center font-bold shadow-md">
                AD
             </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-8">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
