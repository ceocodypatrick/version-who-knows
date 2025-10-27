import React, { useState, useCallback } from 'react';
import type { PlaylistPitchReport } from '~/types.ts';
import { PlaylistPitchTargetCard } from '~/components/PlaylistPitchTargetCard.tsx';
import { generatePitchEmail, researchArtistForPR } from '~/services/geminiService.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { PlaylistSendIcon } from '~/components/icons/PlaylistSendIcon.tsx';

interface PlaylistPitchDisplayProps {
  report: PlaylistPitchReport;
  artistUrl: string;
}

export const PlaylistPitchDisplay: React.FC<PlaylistPitchDisplayProps> = ({ report, artistUrl }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState({ subject: '', body: '' });
    const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
    const [artistInfo, setArtistInfo] = useState<string | null>(null);
    const [pitchError, setPitchError] = useState<string | null>(null);

    const handleGeneratePitch = useCallback(async (playlistName: string, curator: string) => {
        setIsModalOpen(true);
        setIsGeneratingPitch(true);
        setPitchError(null);
        
        try {
            let info = artistInfo;
            if (!info) {
                const [fetchedInfo, researchError] = await researchArtistForPR(artistUrl);
                if (researchError) throw researchError;
                info = fetchedInfo;
                setArtistInfo(fetchedInfo);
            }

            if (info) {
                const topic = `Submission for your '${playlistName}' playlist`;
                const [pitch, pitchError] = await generatePitchEmail(info, topic, `Playlist Curator (${curator})`);
                if (pitchError) throw pitchError;
                if (pitch) setModalContent(pitch);
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setModalContent({ subject: 'Error', body: `Failed to generate pitch email. Please try again. \n\nDetails: ${errorMessage}` });
            setPitchError(errorMessage);
        } finally {
            setIsGeneratingPitch(false);
        }
    }, [artistUrl, artistInfo]);
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setModalContent({ subject: '', body: '' });
        setPitchError(null);
    };

    return (
        <div className="space-y-4">
            <InsightCard title="Playlist Pitch Targets" icon={<PlaylistSendIcon className="w-6 h-6" />}>
                <div className="space-y-4">
                    {report.targets.map((target, index) => (
                        <PlaylistPitchTargetCard key={index} target={target} onGeneratePitch={handleGeneratePitch} />
                    ))}
                </div>
            </InsightCard>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4 animate-fade-in">
                    <div className="bg-zinc-950 rounded-lg shadow-xl p-6 w-full max-w-2xl border border-zinc-800">
                        <h3 className="text-xl font-bold text-[#00ff00] mb-4">Generated Pitch Email</h3>
                        {isGeneratingPitch ? (
                            <div className="flex flex-col items-center justify-center h-64">
                                <svg className="animate-spin h-8 w-8 text-[#00ff00]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <p className="mt-4 text-gray-300">AI is drafting your pitch...</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-400">Subject</label>
                                    <input readOnly value={modalContent.subject} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg font-semibold" />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-400">Body</label>
                                    <textarea readOnly value={modalContent.body} rows={12} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg text-sm whitespace-pre-wrap" />
                                </div>
                            </div>
                        )}
                        <button onClick={handleCloseModal} className="mt-6 w-full font-bold py-2 px-4 rounded-lg transition bg-zinc-800 hover:bg-zinc-700">
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
