import React from 'react';
import type { PlaylistPitchTarget } from '~/types.ts';
import { UsersIcon } from '~/components/icons/UsersIcon.tsx';
import { SpotifyIcon } from '~/components/icons/SpotifyIcon.tsx';
import { AppleMusicIcon } from '~/components/icons/AppleMusicIcon.tsx';
import { LinkIcon } from '~/components/icons/LinkIcon.tsx';

interface PlaylistPitchTargetCardProps {
    target: PlaylistPitchTarget;
    onGeneratePitch: (playlistName: string, curator: string) => void;
}

const PlatformIcon = ({ platform }: { platform: string }) => {
    switch (platform) {
        case 'Spotify': return <SpotifyIcon className="w-5 h-5 text-[#1DB954]" />;
        case 'Apple Music': return <AppleMusicIcon className="w-5 h-5 text-red-500" />;
        default: return <LinkIcon className="w-5 h-5 text-gray-400" />
    }
};

export const PlaylistPitchTargetCard: React.FC<PlaylistPitchTargetCardProps> = ({ target, onGeneratePitch }) => {
    return (
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 shadow-md p-5">
            <div className="flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-2">
                         <PlatformIcon platform={target.platform} />
                         <h3 className="text-lg font-bold text-gray-100">{target.playlistName}</h3>
                    </div>
                    <p className="text-sm text-gray-400">by {target.curator}</p>
                </div>
                <div className="flex items-center gap-2 text-sm bg-zinc-950 px-3 py-1 rounded-full border border-zinc-700">
                    <UsersIcon className="w-4 h-4 text-gray-400" />
                    <span>{target.followerCount}</span>
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-zinc-800">
                <h4 className="text-sm font-semibold text-[#00ff00] mb-1">AI Match Analysis</h4>
                <p className="text-sm text-gray-300">{target.matchAnalysis}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-4">
                 <div className="text-sm text-gray-300">
                    <span className="font-semibold">Submission:</span>
                    {target.submissionContact ? (
                        <a href={target.submissionContact.startsWith('http') ? target.submissionContact : `mailto:${target.submissionContact}`}
                           target="_blank" 
                           rel="noopener noreferrer" 
                           className="ml-2 text-[#00ff00] hover:underline break-all">
                             {target.submissionContact}
                        </a>
                    ) : (
                        <span className="ml-2 text-zinc-500">No public contact found</span>
                    )}
                 </div>
                 <button
                    onClick={() => onGeneratePitch(target.playlistName, target.curator)}
                    disabled={!target.submissionContact}
                    className="w-full md:w-auto px-4 py-2 text-sm font-semibold bg-[#00ff00] text-black hover:bg-green-400 rounded-md disabled:bg-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed"
                >
                    Generate Pitch Email
                </button>
            </div>
        </div>
    );
};
