import React, { useState, useCallback } from 'react';
import { generateArtistAnalytics } from '~/services/geminiService.ts';
import { DataDashboardDisplay } from '~/components/DataDashboardDisplay.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import { Header } from '~/components/Header.tsx';

const PLACEHOLDER_TEXT = `e.g., https://open.spotify.com/artist/... or a social media URL`;

const DataDashboard = React.memo(() => {
    const { data: result, isLoading, error, analyze } = useArtistAnalyzer(generateArtistAnalytics);
    const [artistUrl, setArtistUrl] = useState('');
    const [inputError, setInputError] = useState<string|null>(null);

    const handleAnalysis = useCallback(() => {
        const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
        if (!artistUrl.trim() || !urlPattern.test(artistUrl)) {
            setInputError("Please enter a valid artist URL.");
            return;
        }
        setInputError(null);
        analyze(artistUrl);
    }, [artistUrl, analyze]);
    
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !isLoading) {
          handleAnalysis();
        }
    };
    
    const displayError = inputError || error;

    return (
        <>
            <Header title="Data Dashboard" subtitle="An AI-generated analytics dashboard using publicly available data and intelligent estimations." />
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
                <label htmlFor="artist-url-dashboard" className="block text-lg font-semibold text-gray-300 mb-3">
                    Generate Artist Analytics Dashboard
                </label>
                <input
                    id="artist-url-dashboard"
                    type="text"
                    value={artistUrl}
                    onChange={(e) => setArtistUrl(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={PLACEHOLDER_TEXT}
                    className="w-full p-4 bg-black border border-zinc-700 rounded-lg text-gray-300 placeholder-zinc-600 focus:ring-2 focus:ring-[#00ff00]"
                    disabled={isLoading}
                />
                <button
                    onClick={handleAnalysis}
                    disabled={isLoading || !artistUrl.trim()}
                    className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                >
                    {isLoading ? 'Generating Dashboard...' : 'Generate Dashboard'}
                </button>
            </div>
            
            {displayError && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{displayError}</div>}

            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-300">AI Data Analyst at Work...</h3>
                    <p className="text-gray-400 max-w-md">Aggregating public data from across the web to build a comprehensive artist dashboard.</p>
                </div>
            )}

            {result && !isLoading && (
                <div className="mt-8 animate-fade-in">
                    <DataDashboardDisplay report={result} />
                </div>
            )}
        </>
    );
});

export default DataDashboard;
