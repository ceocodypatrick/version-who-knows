import React, { useState, useCallback, useRef } from 'react';
import { analyzeSong } from '~/services/geminiService.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { MusicalNoteIcon } from '~/components/icons/MusicalNoteIcon.tsx';
import { Header } from '~/components/Header.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import SongPreviewDisplay from '~/components/SongPreviewDisplay.tsx';

const ACCEPTED_AUDIO_TYPES = 'audio/mpeg,audio/wav,audio/x-m4a,audio/flac';

const SongPreviewer: React.FC = () => {
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const { data: result, isLoading, error, analyze, setData: setResult } = useArtistAnalyzer(analyzeSong);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [inputError, setInputError] = useState<string | null>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!ACCEPTED_AUDIO_TYPES.includes(file.type)) {
                setInputError(`Invalid file type. Please upload MP3, WAV, M4A, or FLAC.`);
                return;
            }
            setAudioFile(file);
            setInputError(null);
            setResult(null); // Clear previous results
        }
    };

    const handleAnalyze = useCallback(() => {
        if (!audioFile) {
            setInputError("Please upload an audio file first.");
            return;
        }
        setInputError(null);
        analyze(audioFile);
    }, [audioFile, analyze]);
    
    const displayError = inputError || error;

    if (result) {
        return (
            <div className="animate-fade-in">
                <Header title="AI Song Preview" subtitle="Analysis complete." />
                <SongPreviewDisplay result={result} />
                <button
                    onClick={() => {
                        setResult(null);
                        setAudioFile(null);
                    }}
                    className="mt-6 w-full font-bold py-3 px-4 rounded-lg transition bg-zinc-800 hover:bg-zinc-700">
                    Analyze Another Song
                </button>
            </div>
        )
    }

    return (
        <>
            <Header title="AI Song Preview" subtitle="Get an A&R-level analysis of any track, including its viral potential and a generated cover art concept." />
            <InsightCard title="Upload Track for Analysis" icon={<MusicalNoteIcon className="w-6 h-6" />}>
                 <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Audio Track</label>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className={`w-full p-3 border-2 border-dashed rounded-lg transition text-center ${audioFile ? 'border-green-500 text-green-300' : 'border-zinc-700 text-gray-400 hover:border-[#00ff00] hover:text-[#00ff00]'}`}
                        >
                            {audioFile ? `Selected: ${audioFile.name}` : 'Click to Upload Audio File (MP3, WAV, M4A, FLAC)'}
                        </button>
                         <input
                            ref={fileInputRef}
                            type="file"
                            accept={ACCEPTED_AUDIO_TYPES}
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </div>

                    <button
                        onClick={handleAnalyze}
                        disabled={isLoading || !audioFile}
                        className="w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                    >
                         {isLoading ? 'Analyzing...' : 'Preview Song Potential'}
                    </button>
                </div>
            </InsightCard>

            {displayError && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{displayError}</div>}

            {isLoading && (
                <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-300">AI A&R is listening...</h3>
                    <p className="text-gray-400 max-w-md">Analyzing track dynamics, generating cover art, and forecasting potential. This can take a moment.</p>
                </div>
            )}
        </>
    );
};

export default SongPreviewer;
