import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts';
import type { FinancialReport } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { CurrencyDollarIcon } from '~/components/icons/CurrencyDollarIcon.tsx';
import { ChartTrendingUpIcon } from '~/components/icons/ChartTrendingUpIcon.tsx';

const formatCurrency = (value: number) => {
    if (Math.abs(value) >= 1_000_000) {
        return `$${(value / 1_000_000).toFixed(1)}M`;
    }
    if (Math.abs(value) >= 1_000) {
        return `$${(value / 1_000).toFixed(0)}k`;
    }
    return `$${value.toFixed(0)}`;
};

const formatFullCurrency = (value: number) => new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(value);

const COLORS = ['#00ff00', '#a1a1aa', '#71717a', '#f87171', '#34d399'];

export const FinancialPlannerDisplay: React.FC<{ report: FinancialReport }> = ({ report }) => {
  return (
    <div className="space-y-8">
      <InsightCard title="12-Month Revenue Forecast" icon={<ChartTrendingUpIcon className="w-6 h-6" />}>
        <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={report?.forecast ?? []} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="month" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} tickFormatter={formatCurrency} />
                    <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }} formatter={(value: number) => [formatFullCurrency(value), 'Revenue']}/>
                    <Line type="monotone" dataKey="revenue" stroke="#00ff00" strokeWidth={2} dot={{ r: 4, fill: '#00ff00' }} activeDot={{ r: 8, stroke: '#00ff00' }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
      </InsightCard>

      <div className="grid md:grid-cols-2 gap-8">
        <InsightCard title="Projected Revenue Sources" icon={<CurrencyDollarIcon className="w-6 h-6" />}>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={report?.sources ?? []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                            {(report?.sources ?? []).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: number, name: string) => [`${value}%`, name]} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }} />
                        <Legend wrapperStyle={{fontSize: "12px"}}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </InsightCard>
        
        <InsightCard title="Simulated Royalty Advance Offer" icon={<CurrencyDollarIcon className="w-6 h-6" />}>
            <div className="text-center h-full flex flex-col justify-center items-center">
                <p className="text-gray-400 text-sm">Estimated Advance Amount</p>
                <p className="text-5xl font-bold text-[#00ff00] my-2">{formatCurrency(report?.advanceOffer?.amount ?? 0)}</p>
                <p className="font-semibold text-gray-300">{report?.advanceOffer?.recoupRate ?? 0}% Recoupment Rate</p>
                <p className="text-xs text-zinc-500 mt-4 px-4">{report?.advanceOffer?.note ?? 'Note not available.'}</p>
            </div>
        </InsightCard>
      </div>

      <InsightCard title="Sample Royalty Dashboard" icon={<CurrencyDollarIcon className="w-6 h-6" />}>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-400">
                <thead className="text-xs text-gray-300 uppercase bg-zinc-900">
                    <tr>
                        <th scope="col" className="px-6 py-3">Song</th>
                        <th scope="col" className="px-6 py-3">Platform</th>
                        <th scope="col" className="px-6 py-3 text-right">Earnings</th>
                    </tr>
                </thead>
                <tbody>
                    {report?.sampleRoyaltyDashboard?.map((entry, index) => (
                        <tr key={index} className="border-b border-zinc-800">
                            <th scope="row" className="px-6 py-4 font-medium text-gray-200 whitespace-nowrap">{entry.song}</th>
                            <td className="px-6 py-4">{entry.platform}</td>
                            <td className="px-6 py-4 text-right font-mono">{formatFullCurrency(entry.earnings)}</td>
                        </tr>
                    )) ?? (
                        <tr>
                            <td colSpan={3} className="text-center py-4 text-gray-500">No royalty data available.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
        <p className="text-xs text-zinc-500 mt-4 text-center">
            This is a mock dashboard to demonstrate royalty tracking.
        </p>
      </InsightCard>
    </div>
  );
};
