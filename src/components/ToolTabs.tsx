

import React from 'react';
import type { ActiveTool } from '../types.ts';
import { SparklesIcon } from './icons/SparklesIcon.tsx';
import { CalculatorIcon } from './icons/CalculatorIcon.tsx';
import { MobilePhoneIcon } from './icons/MobilePhoneIcon.tsx';
import { MagnifyingGlassMusicIcon } from './icons/MagnifyingGlassMusicIcon.tsx';
import { MountainIcon } from './icons/MountainIcon.tsx';
import { DocumentTextIcon } from './icons/DocumentTextIcon.tsx';
import { MicrophoneIcon } from './icons/MicrophoneIcon.tsx';
import { NewspaperIcon } from './icons/NewspaperIcon.tsx';
import { LightBulbIcon } from './icons/LightBulbIcon.tsx';
import { VideoCameraIcon } from './icons/VideoCameraIcon.tsx';
import { ChartTrendingUpIcon } from './icons/ChartTrendingUpIcon.tsx';
import { CurrencyDollarIcon } from './icons/CurrencyDollarIcon.tsx';
import { ChartBarIcon } from './icons/ChartBarIcon.tsx';
import { PlaylistSendIcon } from './icons/PlaylistSendIcon.tsx';
import { DiscIcon } from './icons/DiscIcon.tsx';
import { MusicalNoteIcon } from './icons/MusicalNoteIcon.tsx';

interface SidebarProps {
  activeTool: ActiveTool;
  setActiveTool: (tool: ActiveTool) => void;
  setError: (error: string | null) => void;
}

const toolGroups = [
  {
    title: 'Analytics & Strategy',
    tools: [
      { id: 'dashboard', label: 'Dashboard', icon: <ChartBarIcon className="w-5 h-5" /> },
      { id: 'audit', label: 'Proposal Generator', icon: <SparklesIcon className="w-5 h-5" /> },
      { id: 'marketanalyst', label: 'Market Analyst', icon: <ChartTrendingUpIcon className="w-5 h-5" /> },
      { id: 'summitscore', label: 'Summit Score', icon: <MountainIcon className="w-5 h-5" /> },
      { id: 'playlistpitcher', label: 'Playlist Pitcher', icon: <PlaylistSendIcon className="w-5 h-5" /> },
    ],
  },
  {
    title: 'Content & Creation',
    tools: [
      { id: 'songpreviewer', label: 'Song Preview', icon: <MusicalNoteIcon className="w-5 h-5" /> },
      { id: 'contentplanner', label: 'Content Planner', icon: <LightBulbIcon className="w-5 h-5" /> },
      { id: 'prtoolkit', label: 'PR Toolkit', icon: <NewspaperIcon className="w-5 h-5" /> },
      { id: 'visuals', label: 'Visual Creator', icon: <VideoCameraIcon className="w-5 h-5" /> },
      { id: 'transcriber', label: 'Lyrics Transcriber', icon: <MicrophoneIcon className="w-5 h-5" /> },
    ],
  },
  {
    title: 'Utilities',
    tools: [
      { id: 'smartlink', label: 'Smart Link', icon: <MobilePhoneIcon className="w-5 h-5" /> },
      { id: 'credithunter', label: 'Credit Hunter', icon: <MagnifyingGlassMusicIcon className="w-5 h-5" /> },
      { id: 'contracts', label: 'Contract Creator', icon: <DocumentTextIcon className="w-5 h-5" /> },
      { id: 'financials', label: 'Financial Planner', icon: <CurrencyDollarIcon className="w-5 h-5" /> },
      { id: 'calculator', label: 'Royalty Calculator', icon: <CalculatorIcon className="w-5 h-5" /> },
    ],
  },
];


const NavLink = ({ isActive, onClick, icon, label }: {isActive: boolean, onClick: () => void, icon: React.ReactNode, label: string}) => (
    <li>
        <button
            onClick={onClick}
            className={`w-full flex items-center p-2 rounded-md transition-colors text-sm ${
                isActive 
                ? 'bg-zinc-800 text-[#00ff00] font-semibold' 
                : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
            }`}
        >
            <span className="flex-shrink-0 w-6 h-6">{icon}</span>
            <span className="ml-3 hidden md:inline">{label}</span>
        </button>
    </li>
);
  
export const ToolTabs: React.FC<SidebarProps> = ({ activeTool, setActiveTool, setError }) => {
    const handleTabClick = (tool: ActiveTool) => {
        setError(null);
        setActiveTool(tool);
    };

    return (
        <aside className="w-20 md:w-64 bg-black p-4 flex-shrink-0 flex flex-col border-r border-zinc-800 h-screen sticky top-0">
            <div className="flex items-center gap-2 flex-shrink-0 px-2 mb-6">
                <DiscIcon className="w-8 h-8 text-[#00ff00]" style={{ filter: `drop-shadow(0 0 5px #00ff00)` }} />
                <span className="hidden md:inline text-xl font-black text-gray-100 uppercase tracking-tight">
                    Co-Pilot
                </span>
            </div>
            
            <nav className="flex-1 space-y-6 overflow-y-auto">
                {toolGroups.map(group => (
                    <div key={group.title}>
                        <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:block">
                            {group.title}
                        </h3>
                         <ul className="mt-2 space-y-1">
                            {group.tools.map(tool => (
                                <NavLink 
                                    key={tool.id}
                                    isActive={activeTool === tool.id}
                                    onClick={() => handleTabClick(tool.id as ActiveTool)}
                                    icon={tool.icon}
                                    label={tool.label}
                                />
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>
        </aside>
    );
});