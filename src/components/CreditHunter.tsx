import React, { useState, useCallback } from 'react';
import { findMusicCredits } from '~/services/geminiService.ts';
import { CreditResultDisplay } from '~/components/CreditResultDisplay.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import { Header } from '~/components/Header.tsx';

const CreditHunter = React.memo(() => {
    const [artistName, setArtistName] = useState('');
    const [songTitle, setSongTitle] = useState('');
    const { data: report, isLoading, error, analyze } = useArtistAnalyzer(findMusicCredits);
    const [inputError, setInputError] = useState<string|null>(null);

    const handleSearch = useCallback(() => {
        if (!artistName.trim() || !songTitle.trim()) {
            setInputError("Please enter both an artist name and a song title.");
            return;
        }
        setInputError(null);
        analyze(artistName, songTitle);
    }, [artistName, songTitle, analyze]);
    
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !isLoading) {
          handleSearch();
        }
    };

    const displayError = inputError || error;

    return (
        <>
            <Header title="AI Credit Hunter" subtitle="Uncover and verify creative credits for any song from public sources." />

            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="artist-name" className="block text-sm font-medium text-gray-300 mb-2">
                            Artist Name
                        </label>
                        <input
                            id="artist-name"
                            type="text"
                            value={artistName}
                            onChange={(e) => setArtistName(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="e.g., Daft Punk"
                            className="w-full p-3 bg-black border border-zinc-700 rounded-lg text-gray-300 placeholder-zinc-600 focus:ring-2 focus:ring-[#00ff00]"
                            disabled={isLoading}
                        />
                    </div>
                     <div>
                        <label htmlFor="song-title" className="block text-sm font-medium text-gray-300 mb-2">
                            Song Title
                        </label>
                        <input
                            id="song-title"
                            type="text"
                            value={songTitle}
                            onChange={(e) => setSongTitle(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="e.g., Get Lucky"
                            className="w-full p-3 bg-black border border-zinc-700 rounded-lg text-gray-300 placeholder-zinc-600 focus:ring-2 focus:ring-[#00ff00]"
                            disabled={isLoading}
                        />
                    </div>
                </div>
                <button
                    onClick={handleSearch}
                    disabled={isLoading || !artistName.trim() || !songTitle.trim()}
                    className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                >
                    {isLoading ? 'Hunting for Credits...' : 'Find Credits'}
                </button>
                <p className="text-xs text-zinc-500 text-center mt-3">
                    Credit auditing powered by AI, inspired by Muso.ai
                </p>
            </div>
            
            {displayError && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{displayError}</div>}

            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-300">AI Credit Auditor at Work</h3>
                    <p className="text-gray-400 max-w-md">Scanning the web for creative contributions. This can take a moment.</p>
                </div>
            )}

            {report && !isLoading && (
                <div className="mt-8 animate-fade-in">
                    <CreditResultDisplay report={report} />
                </div>
            )}
        </>
    );
});

export default CreditHunter;
