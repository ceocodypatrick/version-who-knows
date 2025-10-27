import React from 'react';

export const Header: React.FC<{ title: string, subtitle?: string }> = React.memo(({ title, subtitle }) => {
  return (
    <div className="mb-8">
      <h1 className="text-3xl md:text-4xl font-black text-gray-100 uppercase tracking-tight">
        {title}
      </h1>
      {subtitle && <p className="mt-2 text-md text-gray-400 max-w-3xl">{subtitle}</p>}
    </div>
  );
});
