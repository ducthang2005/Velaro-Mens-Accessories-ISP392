import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import AdminSidebar from '../components/admin/AdminSidebar';

export default function AdminLayout({ children }) {
  return (
    <div className="bg-primary min-h-screen text-textPrimary font-sans flex flex-col">
      <Navbar />
      
      <main className="pt-[100px] flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          <div className="lg:col-span-1">
            <AdminSidebar />
          </div>

          <div className="lg:col-span-3 space-y-6">
            {children || <Outlet />}
          </div>
          
        </div>
      </main>
    </div>
  );
}
