import React, { useState, useCallback } from 'react';
import { researchArtistForPR, generateContentCampaign } from '~/services/geminiService.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { LightBulbIcon } from '~/components/icons/LightBulbIcon.tsx';
import { ContentIdeaCard } from '~/components/ContentIdeaCard.tsx';
import type { ContentCampaign } from '~/types.ts';
import { ClipboardListIcon } from '~/components/icons/ClipboardListIcon.tsx';
import { SparklesIcon } from '~/components/icons/SparklesIcon.tsx';
import { ContentCalendarDisplay } from '~/components/ContentCalendarDisplay.tsx';
import { Header } from '~/components/Header.tsx';


const PLACEHOLDER_TEXT = `e.g., https://open.spotify.com/artist/... or https://www.instagram.com/artistname/`;

const ContentPlanner: React.FC = () => {
    const [artistUrl, setArtistUrl] = useState('');
    const [artistInfo, setArtistInfo] = useState<string | null>(null);
    const [isResearching, setIsResearching] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [platform, setPlatform] = useState<'TikTok' | 'Instagram' | 'YouTube'>('TikTok');
    const [goal, setGoal] = useState('Promote New Single');
    const [isGenerating, setIsGenerating] = useState(false);
    const [campaign, setCampaign] = useState<ContentCampaign | null>(null);

    const handleResearch = useCallback(async () => {
        const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
        if (!artistUrl.trim() || !urlPattern.test(artistUrl)) {
            setError("Please enter a valid artist URL.");
            return;
        }
        setIsResearching(true);
        setError(null);
        setArtistInfo(null);
        setCampaign(null);
        
        const [info, researchError] = await researchArtistForPR(artistUrl);

        setIsResearching(false);
        if (researchError) {
            setError(researchError.message);
        } else {
            setArtistInfo(info);
        }
    }, [artistUrl]);

    const handleGenerate = useCallback(async () => {
        if (!artistInfo) return;
        setIsGenerating(true);
        setError(null);
        setCampaign(null);

        const [result, generationError] = await generateContentCampaign(artistInfo, platform, goal);
        
        setIsGenerating(false);
        if (generationError) {
            setError(`Failed to generate ideas. ${generationError.message}`);
        } else {
            setCampaign(result);
        }
    }, [artistInfo, platform, goal]);
    
    const renderInitialView = () => (
         <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
            <label htmlFor="artist-url-content" className="block text-lg font-semibold text-gray-300 mb-3">
                Enter Artist URL to Fuel the Idea Generator
            </label>
            <input
                id="artist-url-content"
                type="text"
                value={artistUrl}
                onChange={(e) => setArtistUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !isResearching && artistUrl.trim() && handleResearch()}
                placeholder={PLACEHOLDER_TEXT}
                className="w-full p-4 bg-black border border-zinc-700 rounded-lg text-gray-300 placeholder-zinc-600 focus:ring-2 focus:ring-[#00ff00]"
                disabled={isResearching}
            />
            <button
                onClick={handleResearch}
                disabled={isResearching || !artistUrl.trim()}
                className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
            >
                {isResearching ? 'Researching Artist...' : 'Analyze for Content Ideas'}
            </button>
            {error && <div className="mt-4 bg-red-900/50 text-red-300 p-3 rounded-lg">{error}</div>}
        </div>
    );
    
    const renderPlanner = () => (
         <div className="space-y-8">
            <InsightCard title="Content Strategy Planner" icon={<LightBulbIcon className="w-6 h-6" />}>
                <p className="text-sm text-gray-400 mb-4">
                    Based on your profile, the AI will generate tailored content ideas. Choose your platform and primary goal to begin.
                </p>
                <div className="grid md:grid-cols-3 gap-4 p-4 bg-zinc-900 rounded-lg">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Platform</label>
                        <select value={platform} onChange={(e) => setPlatform(e.target.value as any)} className="w-full p-2 bg-black border border-zinc-700 rounded-lg">
                            <option>TikTok</option>
                            <option>Instagram</option>
                            <option>YouTube</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Goal</label>
                        <select value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full p-2 bg-black border border-zinc-700 rounded-lg">
                            <option>Promote New Single</option>
                            <option>Increase Engagement</option>
                            <option>Grow Followers</option>
                            <option>Build Personal Brand</option>
                        </select>
                    </div>
                    <div className="self-end">
                         <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_10px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                        >
                            {isGenerating ? 'Generating...' : 'Generate Campaign'}
                        </button>
                    </div>
                </div>
                 <button onClick={() => setArtistInfo(null)} className="text-xs mt-3 text-zinc-500 hover:underline">Analyze a different artist</button>
            </InsightCard>

            {error && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{error}</div>}

            {isGenerating && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-xl font-semibold text-gray-300">Brainstorming Viral Campaign...</h3>
                    <p className="text-gray-400 max-w-md">Our AI is analyzing trends and your profile to craft a unique content campaign.</p>
                </div>
            )}

            {campaign && !isGenerating && (
                <div className="space-y-6 animate-fade-in">
                    <InsightCard title="Overall Strategy" icon={<ClipboardListIcon className="w-6 h-6" />}>
                        <p className="text-gray-300">{campaign.strategy}</p>
                    </InsightCard>

                    <div>
                        <h3 className="text-2xl font-bold text-gray-100 mb-4 ml-1">Generated Content Ideas</h3>
                        <div className="space-y-4">
                            {campaign.ideas.map((idea, index) => (
                                <ContentIdeaCard key={index} idea={idea} />
                            ))}
                        </div>
                    </div>
                    
                    <InsightCard title={`${platform} Best Practices`} icon={<SparklesIcon className="w-6 h-6" />}>
                        <ul className="space-y-3">
                            {campaign.bestPractices.map((practice, index) => (
                                <li key={index} className="bg-zinc-900 p-3 rounded-md">
                                    <h5 className="font-semibold text-[#00ff00]">{practice.title}</h5>
                                    <p className="text-sm text-gray-400">{practice.description}</p>
                                </li>
                            ))}
                        </ul>
                    </InsightCard>

                    <ContentCalendarDisplay calendar={campaign.weeklyCalendar} />
                </div>
            )}
        </div>
    );

    return (
        <>
            <Header title="AI Content Planner" subtitle="Generate viral content ideas, platform-specific strategies, and a full content calendar." />
            {artistInfo ? renderPlanner() : renderInitialView()}
        </>
    );
};

export default ContentPlanner;
