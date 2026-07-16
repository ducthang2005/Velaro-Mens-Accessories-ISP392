import React from 'react';

export default function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="bg-secondary rounded-2xl p-6 border border-borderColor shadow-2xl relative overflow-hidden group hover:border-gray-500 transition-colors">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        {Icon && <Icon size={100} className="text-textPrimary" />}
      </div>
      <h3 className="text-textSecondary text-xs font-semibold uppercase tracking-widest">{title}</h3>
      <div className="mt-4 flex items-baseline gap-2 relative z-10">
        <span className="text-4xl font-light text-textPrimary tracking-tight">{value}</span>
      </div>
      <div className="mt-4 flex items-center text-sm text-textSecondary relative z-10">
        {Icon && <Icon size={16} className="mr-2 text-blue-400" />}
        <span>{description}</span>
      </div>
    </div>
  );
}
