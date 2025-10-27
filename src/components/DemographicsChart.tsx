import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { AgeRange } from '~/types.ts';

interface DemographicsChartProps {
  data: AgeRange[];
}

export const DemographicsChart: React.FC<DemographicsChartProps> = ({ data }) => {
  const chartData = data.map(item => ({
    name: item.range,
    percentage: item.percentage
  }));

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
          <Tooltip 
            cursor={{ fill: 'rgba(0, 255, 0, 0.05)' }}
            contentStyle={{ 
                backgroundColor: '#18181b', 
                borderColor: '#27272a',
                borderRadius: '0.5rem'
            }}
            labelStyle={{ color: '#d4d4d8' }}
          />
          <Bar dataKey="percentage" fill="#00ff00" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
