import React, { useState } from 'react';
import type { MasterProposal, StrategicPillar } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { ChecklistItem } from '~/components/ChecklistItem.tsx';
import { BudgetDisplay } from '~/components/BudgetDisplay.tsx';
import { Sources } from '~/components/Sources.tsx';
import { SparklesIcon } from '~/components/icons/SparklesIcon.tsx';
import { UsersIcon } from '~/components/icons/UsersIcon.tsx';
import { LightBulbIcon } from '~/components/icons/LightBulbIcon.tsx';
import { RocketLaunchIcon } from '~/components/icons/RocketLaunchIcon.tsx';
import { ClipboardDocumentCheckIcon } from '~/components/icons/ClipboardDocumentCheckIcon.tsx';
import { ChartTrendingUpIcon } from '~/components/icons/ChartTrendingUpIcon.tsx';

interface MasterProposalDisplayProps {
  proposal: MasterProposal;
  checkedItems: Record<string, boolean>;
  onCheckItem: (itemId: string) => void;
}

const PILLAR_COLORS: Record<StrategicPillar, string> = {
    "Foundation": "border-l-gray-500",
    "Content Transformation": "border-l-blue-500",
    "Strategic Release Cadence": "border-l-purple-500",
    "Community Building": "border-l-green-500",
    "Targeted Digital Offensive": "border-l-red-500",
    "Cultural Placement & Brand Elevation": "border-l-amber-400",
};

export const MasterProposalDisplay: React.FC<MasterProposalDisplayProps> = ({ proposal, checkedItems, onCheckItem }) => {
    const [activeTab, setActiveTab] = useState<'phases' | 'budget'>('phases');
    
    if (!proposal) return null;

    return (
        <div className="space-y-8">
            <h2 className="text-4xl font-black text-center text-gray-100 uppercase tracking-tight">
                Strategic Artist Proposal
            </h2>
            
            <InsightCard title="Executive Summary" icon={<SparklesIcon className="w-6 h-6" />}>
                <p className="text-gray-300 leading-relaxed">{proposal.executiveSummary}</p>
            </InsightCard>

            <InsightCard title="Artist Profile Analysis" icon={<UsersIcon className="w-6 h-6" />}>
                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-[#00ff00] mb-2">Core Identity</h4>
                        <p className="text-gray-300 text-sm">{proposal.artistProfile.coreIdentity}</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-[#00ff00] mb-2">Current Audience</h4>
                        <p className="text-gray-300 text-sm">{proposal.artistProfile.currentAudience}</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-[#00ff00] mb-2">Target Personas</h4>
                        <div className="grid md:grid-cols-3 gap-4">
                            {proposal.artistProfile.targetPersonas.map((persona, index) => (
                                <div key={index} className="bg-zinc-900 p-4 rounded-lg">
                                    <p className="font-bold text-gray-200">{persona.name}</p>
                                    <p className="text-xs text-gray-400 mt-1">{persona.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </InsightCard>

             <InsightCard title="Campaign Strategy" icon={<RocketLaunchIcon className="w-6 h-6" />}>
                <div className="space-y-4">
                    <div>
                        <h4 className="font-semibold text-[#00ff00] mb-2">Core Narrative</h4>
                        <p className="text-gray-300 text-sm">{proposal.coreNarrative}</p>
                    </div>
                    <div>
                        <h4 className="font-semibold text-[#00ff00] mb-2">Primary Goals</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                            {proposal.campaignGoals.map((goal, i) => <li key={i}>{goal}</li>)}
                        </ul>
                    </div>
                </div>
             </InsightCard>
            
            <InsightCard title="Content Pillars" icon={<LightBulbIcon className="w-6 h-6" />}>
                <div className="grid md:grid-cols-2 gap-6">
                    {proposal.contentPillars.map((pillar, index) => (
                        <div key={index} className="bg-zinc-900 p-4 rounded-lg">
                            <h4 className="font-bold text-gray-200">{pillar.pillarName}</h4>
                            <p className="text-sm text-gray-400 mt-1 mb-3">{pillar.description}</p>
                            <ul className="list-disc list-inside space-y-1 text-xs text-gray-300">
                                {pillar.examples.map((ex, i) => <li key={i}>{ex}</li>)}
                            </ul>
                        </div>
                    ))}
                </div>
            </InsightCard>
            
            <InsightCard title="Release Plan" icon={<ClipboardDocumentCheckIcon className="w-6 h-6" />}>
                <div className="border-b border-zinc-800 mb-4">
                    <nav className="flex space-x-4">
                        <button onClick={() => setActiveTab('phases')} className={`px-4 py-2 font-semibold text-sm rounded-t-lg ${activeTab === 'phases' ? 'bg-zinc-900 border-x border-t border-zinc-800 text-[#00ff00]' : 'text-gray-400 hover:text-white'}`}>
                            Phases & Checklist
                        </button>
                        <button onClick={() => setActiveTab('budget')} className={`px-4 py-2 font-semibold text-sm rounded-t-lg ${activeTab === 'budget' ? 'bg-zinc-900 border-x border-t border-zinc-800 text-[#00ff00]' : 'text-gray-400 hover:text-white'}`}>
                            Sample Budget
                        </button>
                    </nav>
                </div>
                {activeTab === 'phases' ? (
                     <div className="space-y-6">
                        {proposal.releasePlan.phases.map((phase, index) => (
                            <div key={index}>
                                <h4 className="text-lg font-bold text-gray-200 mb-4 border-b border-zinc-800 pb-2">{phase.title}</h4>
                                <div className="space-y-5">
                                    {phase.tasks.map(task => (
                                        <div key={task.id} className={`p-4 rounded-lg bg-zinc-900 border-l-4 ${PILLAR_COLORS[task.pillar] || 'border-l-zinc-500'}`}>
                                            <ChecklistItem
                                                item={task}
                                                isChecked={!!checkedItems[task.id]}
                                                onCheck={() => onCheckItem(task.id)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <BudgetDisplay budgetItems={proposal.releasePlan.budget} />
                )}
            </InsightCard>

            <InsightCard title="Key Performance Indicators (KPIs)" icon={<ChartTrendingUpIcon className="w-6 h-6" />}>
                <div className="space-y-4">
                    {proposal.kpis.map((kpiSet, index) => (
                        <div key={index} className="bg-zinc-900 p-4 rounded-lg">
                            <h4 className="font-semibold text-gray-200">{kpiSet.category}</h4>
                            <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-gray-300">
                                {kpiSet.indicators.map((indicator, i) => <li key={i}>{indicator}</li>)}
                            </ul>
                        </div>
                    ))}
                </div>
            </InsightCard>

            <Sources sources={proposal.sources} />
        </div>
    );
};
