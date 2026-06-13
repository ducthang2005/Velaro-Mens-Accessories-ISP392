import React from 'react';

export default function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-[#1a1a1a]">{value}</h3>
        {description && (
          <p className="text-xs text-gray-400 mt-1">{description}</p>
        )}
      </div>
      <div className="w-12 h-12 rounded-full bg-[#f8f6f0] flex items-center justify-center text-[#d4af37]">
        {Icon && <Icon size={24} />}
      </div>
    </div>
  );
}
