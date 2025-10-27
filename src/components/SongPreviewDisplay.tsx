import React from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import type { SongPreviewResult } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { FireIcon } from '~/components/icons/FireIcon.tsx';
import { MusicalNoteIcon } from '~/components/icons/MusicalNoteIcon.tsx';
import { UsersIcon } from '~/components/icons/UsersIcon.tsx';
import { SparklesIcon } from '~/components/icons/SparklesIcon.tsx';


interface SongPreviewDisplayProps {
  result: SongPreviewResult;
}

const getScoreColor = (value: number) => {
    if (value < 40) return '#fbbf24'; // amber-400
    if (value < 75) return '#a3e635'; // lime-400
    return '#00ff00'; // brand-green
};


const SongPreviewDisplay: React.FC<SongPreviewDisplayProps> = ({ result }) => {
    const score = Math.round(result.viralityScore);
    const scoreData = [{ name: 'score', value: score }];
    const scoreColor = getScoreColor(score);
    
    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-center text-gray-100">
                Song Analysis: <span className="text-[#00ff00]">{result.title}</span>
            </h2>
            
             <div className="grid lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                    <InsightCard title="Generated Cover Art" icon={<span>🖼️</span>}>
                        <img
                            src={`data:image/jpeg;base64,${result.coverArtBase64}`}
                            alt={`AI-generated cover art for ${result.title}`}
                            className="rounded-lg shadow-lg w-full aspect-square object-cover"
                        />
                    </InsightCard>
                </div>
                <div className="lg:col-span-2 flex flex-col gap-8">
                    <InsightCard title="Viral Potential" icon={<FireIcon className="w-6 h-6" />}>
                        <div className="h-48 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <RadialBarChart 
                                cx="50%" 
                                cy="50%" 
                                innerRadius="60%" 
                                outerRadius="90%" 
                                barSize={20} 
                                data={scoreData}
                                startAngle={90}
                                endAngle={-270}
                                >
                                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                                <RadialBar background={{ fill: '#27272a' }} dataKey="value" cornerRadius={10} fill={scoreColor} />
                                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="text-5xl font-bold" style={{ fill: scoreColor }}>
                                    {score}
                                </text>
                                </RadialBarChart>
                            </ResponsiveContainer>
                        </div>
                        <p className="text-center text-sm text-gray-400 mt-2">{result.viralityAnalysis}</p>
                    </InsightCard>
                    <InsightCard title="Mood & Genre" icon={<MusicalNoteIcon className="w-6 h-6" />}>
                        <div className="flex flex-wrap gap-2">
                            {result.moodAndGenre.map((tag, index) => (
                                <span key={index} className="bg-zinc-800 text-gray-300 text-xs font-medium px-2.5 py-1 rounded-full">{tag}</span>
                            ))}
                        </div>
                    </InsightCard>
                </div>
             </div>

            <InsightCard title="A&R Summary" icon={<span>📝</span>}>
                <p className="text-gray-300">{result.summary}</p>
                <h4 className="font-semibold text-gray-200 mt-4 mb-2">Primary Instruments Identified:</h4>
                <div className="flex flex-wrap gap-2">
                    {result.instrumentation.map((tag, index) => (
                        <span key={index} className="bg-zinc-900 border border-zinc-700 text-gray-300 text-xs font-medium px-2.5 py-1 rounded-md">{tag}</span>
                    ))}
                </div>
            </InsightCard>
            
            <div className="grid md:grid-cols-2 gap-8">
                 <InsightCard title="Recommended Platform Fit" icon={<SparklesIcon className="w-6 h-6" />}>
                    <div className="space-y-3">
                        {result.platformFit.map((fit, index) => (
                            <div key={index} className="bg-zinc-900 p-3 rounded-lg">
                                <h4 className="font-semibold text-[#00ff00]">{fit.platform}</h4>
                                <p className="text-sm text-gray-400">{fit.reason}</p>
                            </div>
                        ))}
                    </div>
                 </InsightCard>
                 <InsightCard title="Target Audience" icon={<UsersIcon className="w-6 h-6" />}>
                    <ul className="list-disc list-inside space-y-2 text-gray-300">
                        {result.targetAudience.map((audience, index) => (
                            <li key={index}>{audience}</li>
                        ))}
                    </ul>
                </InsightCard>
            </div>

        </div>
    );
};

export default SongPreviewDisplay;
