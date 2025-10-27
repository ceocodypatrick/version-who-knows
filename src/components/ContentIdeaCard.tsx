import React from 'react';
import type { ContentIdea } from '~/types.ts';
import { FireIcon } from '~/components/icons/FireIcon.tsx';
import { CheckCircleIcon } from '~/components/icons/CheckCircleIcon.tsx';

interface ContentIdeaCardProps {
    idea: ContentIdea;
}

const getViralPotentialColor = (potential: string) => {
    switch (potential) {
        case 'Very High': return 'text-red-400';
        case 'High': return 'text-amber-400';
        case 'Medium': return 'text-green-400';
        default: return 'text-gray-400';
    }
}

export const ContentIdeaCard: React.FC<ContentIdeaCardProps> = ({ idea }) => {
    return (
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 shadow-lg overflow-hidden animate-fade-in">
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-lg font-bold text-gray-100">{idea.title}</h3>
                        <p className="text-sm text-gray-400 mt-1">{idea.description}</p>
                    </div>
                    <div className={`flex items-center gap-1 text-sm font-bold ${getViralPotentialColor(idea.viralPotential)} bg-zinc-950 px-3 py-1 rounded-full`}>
                        <FireIcon className="w-4 h-4" />
                        <span>{idea.viralPotential} Viral Potential</span>
                    </div>
                </div>

                <div className="mt-4 flex gap-4 text-xs text-gray-400">
                    <span className="bg-zinc-800 px-2 py-1 rounded-md font-semibold">Platform: {idea.platform}</span>
                    <span className="bg-zinc-800 px-2 py-1 rounded-md font-semibold">Format: {idea.format}</span>
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-800">
                    <h4 className="font-semibold text-gray-300 mb-3">Actionable Steps:</h4>
                    <ul className="space-y-2">
                        {idea.details.map((step, index) => (
                            <li key={index} className="flex items-start">
                                <CheckCircleIcon className="w-5 h-5 text-[#00ff00] mr-2 mt-px flex-shrink-0" />
                                <span className="text-gray-300 text-sm">{step}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};
