import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';
import type { ArtistAnalyticsReport } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { ChartLineIcon } from '~/components/icons/ChartLineIcon.tsx';
import { UsersIcon } from '~/components/icons/UsersIcon.tsx';
import { ClipboardListIcon } from '~/components/icons/ClipboardListIcon.tsx';

const formatNumber = (value: number) => {
    if (Math.abs(value) >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1)}M`;
    }
    if (Math.abs(value) >= 1_000) {
        return `${(value / 1_000).toFixed(0)}k`;
    }
    return value.toString();
};

export const DataDashboardDisplay: React.FC<{ report: ArtistAnalyticsReport }> = ({ report }) => {
  return (
    <div className="space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {report?.keyMetrics?.map(metric => (
                <div key={metric.metric} className="bg-zinc-900 p-4 rounded-lg border border-zinc-800 text-center">
                    <p className="text-sm text-gray-400">{metric.metric}</p>
                    <p className="text-2xl font-bold text-[#00ff00]">{metric.value}</p>
                </div>
            ))}
        </div>
      
      <InsightCard title="Historical Performance (Spotify Monthly Listeners)" icon={<ChartLineIcon className="w-6 h-6" />}>
        <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={report?.historicalPerformance} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="month" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={formatNumber} />
                    <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }} formatter={(value: number) => [new Intl.NumberFormat().format(value), 'Listeners']}/>
                    <Line type="monotone" dataKey="listeners" stroke="#00ff00" strokeWidth={2} dot={{ r: 4, fill: '#00ff00' }} activeDot={{ r: 8, stroke: '#00ff00' }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
      </InsightCard>

      <div className="grid md:grid-cols-2 gap-8">
        <InsightCard title="Audience Demographics (Age)" icon={<UsersIcon className="w-6 h-6" />}>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report?.audienceDemographics} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                        <XAxis type="number" stroke="#a1a1aa" fontSize={12} tickFormatter={(value) => `${value}%`} />
                        <YAxis type="category" dataKey="range" stroke="#a1a1aa" fontSize={12} width={50} />
                        <Tooltip cursor={{ fill: 'rgba(0, 255, 0, 0.05)' }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }} formatter={(value: number) => [`${value}%`]}/>
                        <Bar dataKey="percentage" fill="#00ff00" radius={[0, 4, 4, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </InsightCard>
        
        <InsightCard title="Recent Playlist Placements" icon={<ClipboardListIcon className="w-6 h-6" />}>
            <div className="space-y-4 h-64 overflow-y-auto pr-2">
                {(report?.playlistPlacements?.length ?? 0) > 0 ? report.playlistPlacements.map((placement, index) => (
                    <div key={index} className="p-3 bg-zinc-900 rounded-md border-l-4 border-[#00ff00]">
                    <p className="font-semibold text-gray-200">{placement.playlistName}</p>
                    <p className="text-sm text-gray-400">Curator: {placement.curator} | Added: {placement.dateAdded}</p>
                    </div>
                )) : <p className="text-gray-400 text-center pt-20">No significant recent placements found.</p>}
            </div>
        </InsightCard>
      </div>
    </div>
  );
};
