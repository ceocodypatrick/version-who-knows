import React from 'react';
import type { MarketAnalysisResult } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { ChartTrendingUpIcon } from '~/components/icons/ChartTrendingUpIcon.tsx';
import { SparklesIcon } from '~/components/icons/SparklesIcon.tsx';
import { UsersIcon } from '~/components/icons/UsersIcon.tsx';
import { LightBulbIcon } from '~/components/icons/LightBulbIcon.tsx';

interface MarketAnalysisDisplayProps {
  result: MarketAnalysisResult;
  genre: string;
}

export const MarketAnalysisDisplay: React.FC<MarketAnalysisDisplayProps> = ({ result, genre }) => {
  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-center">
        Market Analysis: <span className="text-[#00ff00]">{genre}</span>
      </h2>
      
      <InsightCard title="Market Summary" icon={<ChartTrendingUpIcon className="w-6 h-6" />}>
        <p className="text-gray-300">{result.marketSummary}</p>
      </InsightCard>

      <div className="grid md:grid-cols-2 gap-8">
        <InsightCard title="Key Platforms" icon={<SparklesIcon className="w-6 h-6" />}>
          <ul className="list-disc list-inside space-y-2 text-gray-300">
            {result.keyPlatforms.map((platform, index) => <li key={index}>{platform}</li>)}
          </ul>
        </InsightCard>
        <InsightCard title="Effective Content Strategies" icon={<LightBulbIcon className="w-6 h-6" />}>
          <ul className="list-disc list-inside space-y-2 text-gray-300">
            {result.contentStrategies.map((strategy, index) => <li key={index}>{strategy}</li>)}
          </ul>
        </InsightCard>
      </div>

      <InsightCard title="Trending Artists" icon={<UsersIcon className="w-6 h-6" />}>
        <div className="space-y-4">
          {result.trendingArtists.map((artist, index) => (
            <div key={index} className="p-3 bg-zinc-900 rounded-md border-l-4 border-[#00ff00]">
              <h4 className="font-semibold text-gray-200">{artist.name}</h4>
              <p className="text-sm text-gray-400">{artist.reason}</p>
            </div>
          ))}
        </div>
      </InsightCard>

       <InsightCard title="Typical Audience Profile" icon={<UsersIcon className="w-6 h-6" />}>
          <ul className="list-disc list-inside space-y-2 text-gray-300">
            {result.audienceProfile.map((profile, index) => <li key={index}>{profile}</li>)}
          </ul>
        </InsightCard>
    </div>
  );
};
