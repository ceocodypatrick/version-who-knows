import React, { useState, useCallback } from 'react';
import { analyzeMarket } from '~/services/geminiService.ts';
import { MarketAnalysisDisplay } from '~/components/MarketAnalysisDisplay.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import { Header } from '~/components/Header.tsx';

const MarketAnalyst = React.memo(() => {
    const [genre, setGenre] = useState('');
    const { data: result, isLoading, error, analyze } = useArtistAnalyzer(analyzeMarket);
    const [inputError, setInputError] = useState<string | null>(null);

    const handleAnalysis = useCallback(() => {
        if (!genre.trim()) {
            setInputError("Please enter a genre, sub-genre, or niche scene to analyze.");
            return;
        }
        setInputError(null);
        analyze(genre);
    }, [genre, analyze]);
    
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !isLoading) {
          handleAnalysis();
        }
    };

    const displayError = inputError || error;

    return (
        <>
            <Header title="AI Market Analyst" subtitle="Get a strategic overview of any music genre, sub-genre, or niche scene." />
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
                <label htmlFor="genre-input" className="block text-lg font-semibold text-gray-300 mb-3">
                    Analyze a Music Market or Genre
                </label>
                <input
                    id="genre-input"
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="e.g., UK Drill, Hyperpop, Lofi Hip-Hop for studying"
                    className="w-full p-4 bg-black border border-zinc-700 rounded-lg text-gray-300 placeholder-zinc-600 focus:ring-2 focus:ring-[#00ff00]"
                    disabled={isLoading}
                />
                <button
                    onClick={handleAnalysis}
                    disabled={isLoading || !genre.trim()}
                    className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                >
                    {isLoading ? 'Analyzing Market...' : 'Generate Market Analysis'}
                </button>
            </div>
            
            {displayError && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{displayError}</div>}

            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-300">AI Market Analyst is on the case...</h3>
                    <p className="text-gray-400 max-w-md">Scanning public data to build a strategic overview of the requested music scene.</p>
                </div>
            )}

            {result && !isLoading && (
                <div className="mt-8 animate-fade-in">
                    <MarketAnalysisDisplay result={result} genre={genre} />
                </div>
            )}
        </>
    );
});

export default MarketAnalyst;
