import React from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import type { SummitScoreResult } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { RocketLaunchIcon } from '~/components/icons/RocketLaunchIcon.tsx';
import { ChartTrendingUpIcon } from '~/components/icons/ChartTrendingUpIcon.tsx';
import { FireIcon } from '~/components/icons/FireIcon.tsx';

interface SummitScoreDisplayProps {
  result: SummitScoreResult;
}

const COLORS = ['#00ff00', '#a1a1aa', '#71717a'];

export const SummitScoreDisplay: React.FC<SummitScoreDisplayProps> = ({ result }) => {
  const score = Math.round(result.score);
  const scoreData = [{ name: 'score', value: score }];
  
  const getScoreColor = (value: number) => {
    if (value < 40) return '#f87171'; // red-400
    if (value < 70) return '#fbbf24'; // amber-400
    return '#00ff00';
  };
  const scoreColor = getScoreColor(score);
  
  const engagementData = [
      { name: 'Artist', rate: result.engagementAnalysis.rate },
      { name: 'Benchmark', rate: result.engagementAnalysis.benchmark },
  ];

  return (
    <div className="space-y-8">
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 flex flex-col items-center justify-center bg-zinc-950 rounded-xl border border-zinc-800 p-6">
          <ResponsiveContainer width="100%" height={200}>
            <RadialBarChart 
              cx="50%" 
              cy="65%" 
              innerRadius="65%" 
              outerRadius="100%" 
              barSize={20} 
              data={scoreData}
              startAngle={180}
              endAngle={0}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar background={{ fill: '#27272a' }} dataKey="value" cornerRadius={10} fill={scoreColor} />
              <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle" className="text-5xl font-bold" style={{ fill: scoreColor }}>
                {score}
              </text>
              <text x="50%" y="85%" textAnchor="middle" dominantBaseline="middle" className="text-lg font-medium fill-gray-400">
                Summit Score
              </text>
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        <div className="md:col-span-2">
            <InsightCard title="Strategic Diagnosis" icon={<RocketLaunchIcon className="w-6 h-6" />}>
                <p className="text-gray-300">{result.summary}</p>
            </InsightCard>
        </div>
      </div>

      <div className="grid md:grid-cols-5 gap-8">
        <div className="md:col-span-3">
             <InsightCard title="Engagement Analysis" icon={<ChartTrendingUpIcon className="w-6 h-6" />}>
                 <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={engagementData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                             <XAxis type="number" stroke="#a1a1aa" fontSize={12} tickFormatter={(value) => `${value}%`} />
                             <YAxis type="category" dataKey="name" stroke="#a1a1aa" fontSize={12} width={80} />
                             <Tooltip cursor={{ fill: 'rgba(0, 255, 0, 0.05)' }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }}/>
                             <Bar dataKey="rate" radius={[0, 4, 4, 0]}>
                                {engagementData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === 0 ? scoreColor : '#3f3f46'} />
                                ))}
                             </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                 </div>
                 <p className="text-center text-sm text-gray-400 mt-2">{result.engagementAnalysis.diagnosis}</p>
             </InsightCard>
        </div>
        <div className="md:col-span-2">
             <InsightCard title="Content Mix" icon={<FireIcon className="w-6 h-6" />}>
                <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                             <Pie data={result.contentAnalysis.mix} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} label>
                                {result.contentAnalysis.mix.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                             </Pie>
                             <Tooltip cursor={{ fill: 'rgba(0, 255, 0, 0.05)' }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a' }}/>
                             <Legend wrapperStyle={{fontSize: "12px"}}/>
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                 <p className="text-center text-sm text-gray-400 mt-2">{result.contentAnalysis.diagnosis}</p>
            </InsightCard>
        </div>
      </div>

      <InsightCard title="Roadmap to Recovery" icon={<RocketLaunchIcon className="w-6 h-6" />}>
        <p className="text-sm text-gray-400 mb-4">
          A strategic pivot is required. Here is a clear, step-by-step plan to cultivate a genuine, engaged community.
        </p>
        <div className="space-y-4">
          {result.roadmapToRecovery.map((step, i) => (
            <div key={i} className="bg-zinc-900 p-4 rounded-lg border border-zinc-800">
               <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-950 border border-green-700 text-[#00ff00] flex items-center justify-center font-bold text-lg">
                        {i + 1}
                    </div>
                    <div>
                        <h4 className="font-semibold text-[#00ff00]">{step.title}</h4>
                        <p className="text-gray-300 mt-1 text-sm">{step.description}</p>
                    </div>
               </div>
            </div>
          ))}
        </div>
      </InsightCard>
    </div>
  );
};
