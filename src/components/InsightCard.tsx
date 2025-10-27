import React from 'react';

interface InsightCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export const InsightCard = React.memo(({ title, icon, children }: InsightCardProps) => {
  return (
    <div className="bg-zinc-950 rounded-xl border border-zinc-800 shadow-lg h-full">
      <div className="p-5 border-b border-zinc-800">
        <div className="flex items-center space-x-3">
          <div className="text-[#00ff00]">
            {icon}
          </div>
          <h3 className="text-lg font-semibold text-gray-100">{title}</h3>
        </div>
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  );
});
