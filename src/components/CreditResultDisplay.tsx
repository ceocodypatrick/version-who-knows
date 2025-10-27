import React, { useMemo } from 'react';
import type { CreditReport, CreditEntry } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { UserCheckIcon } from '~/components/icons/UserCheckIcon.tsx';
import { LinkIcon } from '~/components/icons/LinkIcon.tsx';

interface CreditResultDisplayProps {
  report: CreditReport;
}

export const CreditResultDisplay: React.FC<CreditResultDisplayProps> = ({ report }) => {
  const groupedCredits = useMemo(() => {
    if (!report || !report.credits) return {};
    return report.credits.reduce((acc, credit) => {
      const role = credit.role || 'Uncategorized';
      if (!acc[role]) {
        acc[role] = [];
      }
      acc[role].push(credit);
      return acc;
    }, {} as Record<string, CreditEntry[]>);
  }, [report]);

  const sortedRoles = Object.keys(groupedCredits).sort();

  if (!report || !report.credits || report.credits.length === 0) {
    return (
      <InsightCard title="No Results Found" icon={<UserCheckIcon className="w-6 h-6" />}>
        <p className="text-gray-400">
          The AI Credit Hunter could not find any specific credits for "{report.artistName}" on the song "{report.trackTitle}". 
          This could mean the credits aren't publicly listed, or there might be a typo in the inputs.
        </p>
      </InsightCard>
    );
  }

  return (
    <div className="bg-zinc-950 rounded-xl border border-zinc-800 shadow-lg">
      <div className="p-5 border-b border-zinc-800">
        <h2 className="text-2xl font-bold text-gray-100">{report.trackTitle}</h2>
        <p className="text-lg text-gray-400">{report.artistName}</p>
        {report.isrc && (
          <p className="text-sm font-mono text-[#00ff00] mt-2 bg-zinc-900 inline-block px-2 py-1 rounded-md">
            ISRC: {report.isrc}
          </p>
        )}
      </div>
      <div className="p-5 space-y-6">
        {sortedRoles.map(role => (
          <div key={role}>
            <h3 className="text-md font-semibold text-gray-300 mb-3 border-b border-zinc-800 pb-2">{role}</h3>
            <ul className="space-y-3">
              {groupedCredits[role].map((credit, index) => (
                <li key={index} className="flex items-center justify-between bg-zinc-900 p-3 rounded-md">
                  <span className="font-medium text-gray-200">{credit.creditedName}</span>
                  <a 
                    href={credit.sourceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-center gap-1 text-xs text-[#00ff00] hover:underline"
                    title={`Source: ${credit.platform}`}
                  >
                     <img src={`https://www.google.com/s2/favicons?domain=${new URL(credit.sourceUrl).hostname}&sz=16`} alt="favicon" className="w-4 h-4 rounded"/>
                    {credit.platform}
                    <LinkIcon className="w-3 h-3"/>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
