import React, { useState, useCallback } from 'react';
import { generateFinancialForecast } from '~/services/geminiService.ts';
import { FinancialPlannerDisplay } from '~/components/FinancialPlannerDisplay.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import { Header } from '~/components/Header.tsx';

const PLACEHOLDER_TEXT = `e.g., https://open.spotify.com/artist/...`;

const FinancialPlanner = React.memo(() => {
    const { data: result, isLoading, error, analyze } = useArtistAnalyzer(generateFinancialForecast);
    const [artistUrl, setArtistUrl] = useState('');
    const [inputError, setInputError] = useState<string | null>(null);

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
            <Header title="AI Financial Planner" subtitle="Generate a 12-month revenue forecast and a simulated royalty advance offer based on public data."/>
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
                <label htmlFor="artist-url-financial" className="block text-lg font-semibold text-gray-300 mb-3">
                    Generate AI-Powered Financial Forecast
                </label>
                <input
                    id="artist-url-financial"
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
                    {isLoading ? 'Forecasting...' : 'Generate Financial Plan'}
                </button>
            </div>
            
            {displayError && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{displayError}</div>}

            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-300">AI Financial Analyst is on the case...</h3>
                    <p className="text-gray-400 max-w-md">Analyzing public data to forecast revenue, simulate advance offers, and build a sample dashboard.</p>
                </div>
            )}

            {result && !isLoading && (
                <div className="mt-8 animate-fade-in">
                    <FinancialPlannerDisplay report={result} />
                </div>
            )}
        </>
    );
});

export default FinancialPlanner;
