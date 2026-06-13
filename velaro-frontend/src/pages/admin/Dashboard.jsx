import React, { useState, useEffect } from 'react';
import StatCard from '../../components/admin/StatCard';
import adminService from '../../services/adminService';
import { Users, Server, HardDrive } from 'lucide-react';

export default function Dashboard() {
  const [totalStaff, setTotalStaff] = useState(0);
  const [totalManager, setTotalManager] = useState(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const accounts = await adminService.getInternalAccounts();
        setTotalStaff(accounts.length);
        const managers = accounts.filter(acc => acc.role === 'manager').length;
        setTotalManager(managers);
      } catch (error) {
        console.error("Lỗi khi tải thống kê", error);
      }
    };
    fetchStats();
  }, []);

  const stats = [
    { 
      title: 'Tổng Nhân Sự', 
      value: totalStaff.toString(), 
      icon: Users, 
      desc: `Manager: ${totalManager} | Staff: ${totalStaff - totalManager}` 
    },
    { title: 'Trạng thái API', value: 'OK', icon: Server, desc: 'Tất cả hệ thống hoạt động' },
    { title: 'Sao lưu lần cuối', value: 'Chưa khả dụng', icon: HardDrive, desc: 'Đang chờ API Backup' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-serif text-[#1a1a1a]">Tổng quan Hệ thống</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <StatCard
            key={idx}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            description={stat.desc}
          />
        ))}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mt-8 min-h-[400px] flex items-center justify-center">
        <p className="text-gray-400">Khu vực hiển thị Biểu đồ hoặc Log (Đang phát triển)</p>
      </div>
    </div>
  );
}
