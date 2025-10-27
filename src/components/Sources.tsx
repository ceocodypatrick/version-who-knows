import React from 'react';
import { InsightCard } from '~/components/InsightCard.tsx';
import { LinkIcon } from '~/components/icons/LinkIcon.tsx';

interface SourcesProps {
  sources: any[];
}

export const Sources: React.FC<SourcesProps> = ({ sources }) => {
  if (!sources || sources.length === 0) {
    return null;
  }
  
  // Filter for web sources and remove duplicates by URI
  const webSources = sources.filter(s => s.web && s.web.uri);
  const uniqueSources = Array.from(new Map(webSources.map(s => [s.web.uri, s])).values());
  
  if(uniqueSources.length === 0) {
    return null;
  }

  return (
    <InsightCard title="Information Sources" icon={<LinkIcon className="w-6 h-6" />}>
      <p className="text-sm text-gray-400 mb-4">
        The AI analysis was grounded in the following public sources to generate insights.
      </p>
      <ul className="space-y-2">
        {uniqueSources.map((source, index) => (
          <li key={index} className="flex items-center">
             <img src={`https://www.google.com/s2/favicons?domain=${source.web.uri}&sz=16`} alt="favicon" className="w-4 h-4 mr-2"/>
            <a
              href={source.web.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#00ff00] hover:text-green-400 hover:underline transition-colors text-sm truncate"
              title={source.web.title || source.web.uri}
            >
              {source.web.title || source.web.uri}
            </a>
          </li>
        ))}
      </ul>
    </InsightCard>
  );
};
