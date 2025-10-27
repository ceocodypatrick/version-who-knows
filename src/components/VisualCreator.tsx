import React, { useState, useCallback, useRef } from 'react';
import { researchArtistForPR, generateVisualConcept } from '~/services/geminiService.ts';
import type { VisualConceptResult } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { VideoCameraIcon } from '~/components/icons/VideoCameraIcon.tsx';
import { VisualConceptDisplay } from '~/components/VisualConceptDisplay.tsx';
import { Header } from '~/components/Header.tsx';

const PLACEHOLDER_TEXT = `e.g., https://open.spotify.com/artist/... or https://www.instagram.com/artistname/`;
const ACCEPTED_AUDIO_TYPES = 'audio/mpeg,audio/wav,audio/x-m4a,audio/flac';

const VisualCreator: React.FC = () => {
    const [artistUrl, setArtistUrl] = useState('');
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [visualType, setVisualType] = useState('Spotify Canvas');
    
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<VisualConceptResult | null>(null);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!ACCEPTED_AUDIO_TYPES.includes(file.type)) {
                setError(`Invalid file type. Please upload MP3, WAV, M4A, or FLAC.`);
                return;
            }
            setAudioFile(file);
            setError(null);
        }
    };
    
    const handleGenerate = useCallback(async () => {
        const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
        if (!artistUrl.trim() || !urlPattern.test(artistUrl)) {
            setError("Please enter a valid artist URL.");
            return;
        }
        if (!audioFile) {
            setError("Please upload an audio file.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            setLoadingMessage('Researching artist for context...');
            const [artistInfo, researchError] = await researchArtistForPR(artistUrl);

            if (researchError) throw researchError;

            if (artistInfo) {
                setLoadingMessage('Generating creative concept & visuals...');
                const [visualResult, visualError] = await generateVisualConcept(artistInfo, audioFile, visualType);
                 if (visualError) throw visualError;
                 setResult(visualResult);
            }
        } catch (err) {
             if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unknown error occurred.");
            }
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, [artistUrl, audioFile, visualType]);

    if (result) {
        return (
            <div className="animate-fade-in">
                <Header title="AI Visual Creator" subtitle="Concept generated successfully." />
                <VisualConceptDisplay result={result} />
                <button 
                    onClick={() => {
                        setResult(null);
                        setAudioFile(null);
                    }}
                    className="mt-6 w-full font-bold py-3 px-4 rounded-lg transition bg-zinc-800 hover:bg-zinc-700">
                    Create Another Visual
                </button>
            </div>
        )
    }

    return (
        <>
            <Header title="AI Visual Creator" subtitle="Generate complete visual concepts and key art for your music, from Spotify Canvases to promo clips." />

            <InsightCard title="Concept Inputs" icon={<VideoCameraIcon className="w-6 h-6" />}>
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">1. Artist Context</label>
                        <input
                            type="text"
                            value={artistUrl}
                            onChange={(e) => setArtistUrl(e.target.value)}
                            placeholder={PLACEHOLDER_TEXT}
                            className="w-full p-3 bg-black border border-zinc-700 rounded-lg"
                            disabled={isLoading}
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">2. Audio Track</label>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className={`w-full p-3 border-2 border-dashed rounded-lg transition text-center ${audioFile ? 'border-green-500 text-green-300' : 'border-zinc-700 text-gray-400 hover:border-[#00ff00] hover:text-[#00ff00]'}`}
                        >
                            {audioFile ? `Selected: ${audioFile.name}` : 'Click to Upload Audio File'}
                        </button>
                         <input
                            ref={fileInputRef}
                            type="file"
                            accept={ACCEPTED_AUDIO_TYPES}
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">3. Visual Type</label>
                        <select
                            value={visualType}
                            onChange={(e) => setVisualType(e.target.value)}
                            className="w-full p-3 bg-black border border-zinc-700 rounded-lg"
                        >
                            <option>Spotify Canvas</option>
                            <option>Music Visualizer</option>
                            <option>Promo Clip</option>
                        </select>
                    </div>
                    
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !artistUrl.trim() || !audioFile}
                        className="w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                    >
                         {isLoading ? 'Generating...' : 'Generate Visual Concept'}
                    </button>
                </div>
            </InsightCard>

            {error && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{error}</div>}

            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-300">{loadingMessage}</h3>
                </div>
            )}
        </>
    );
};

export default VisualCreator;
