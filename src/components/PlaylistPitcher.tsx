import React, { useState, useCallback } from 'react';
import { findPlaylistTargets } from '~/services/geminiService.ts';
import { PlaylistPitchDisplay } from '~/components/PlaylistPitchDisplay.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import { Header } from '~/components/Header.tsx';

const URL_PLACEHOLDER = `e.g., https://open.spotify.com/artist/...`;
const SONG_URL_PLACEHOLDER = `e.g., https://open.spotify.com/track/...`;

const PlaylistPitcher = React.memo(() => {
    const { data: result, isLoading, error, analyze } = useArtistAnalyzer(findPlaylistTargets);
    const [artistUrl, setArtistUrl] = useState('');
    const [songUrl, setSongUrl] = useState('');
    const [inputError, setInputError] = useState<string | null>(null);

    const handleSearch = useCallback(() => {
        const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
        if (!artistUrl.trim() || !urlPattern.test(artistUrl)) {
            setInputError("Please enter a valid artist URL.");
            return;
        }
        if (!songUrl.trim() || !urlPattern.test(songUrl)) {
            setInputError("Please enter a valid song URL.");
            return;
        }
        setInputError(null);
        analyze(artistUrl, songUrl);
    }, [artistUrl, songUrl, analyze]);

    const displayError = inputError || error;

    return (
        <>
            <Header title="AI Playlist Pitcher" subtitle="Discover under-the-radar playlists and generate tailored pitch emails to curators." />
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="artist-url-pitcher" className="block text-sm font-medium text-gray-300 mb-2">
                            Artist URL
                        </label>
                        <input
                            id="artist-url-pitcher"
                            type="text"
                            value={artistUrl}
                            onChange={(e) => setArtistUrl(e.target.value)}
                            placeholder={URL_PLACEHOLDER}
                            className="w-full p-3 bg-black border border-zinc-700 rounded-lg"
                            disabled={isLoading}
                        />
                    </div>
                     <div>
                        <label htmlFor="song-url-pitcher" className="block text-sm font-medium text-gray-300 mb-2">
                            Song URL to Pitch
                        </label>
                        <input
                            id="song-url-pitcher"
                            type="text"
                            value={songUrl}
                            onChange={(e) => setSongUrl(e.target.value)}
                            placeholder={SONG_URL_PLACEHOLDER}
                            className="w-full p-3 bg-black border border-zinc-700 rounded-lg"
                            disabled={isLoading}
                        />
                    </div>
                </div>
                <button
                    onClick={handleSearch}
                    disabled={isLoading || !artistUrl.trim() || !songUrl.trim()}
                    className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                >
                    {isLoading ? 'Finding Playlists...' : 'Find Playlist Targets'}
                </button>
            </div>
            
            {displayError && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{displayError}</div>}

            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    <h3 className="text-lg font-semibold text-gray-300">AI Publicist is on the hunt...</h3>
                    <p className="text-gray-400 max-w-md">Scanning the web for high-potential, 'under-the-radar' playlists and curator contacts.</p>
                </div>
            )}

            {result && !isLoading && (
                <div className="mt-8 animate-fade-in">
                    <PlaylistPitchDisplay report={result} artistUrl={artistUrl} />
                </div>
            )}
        </>
    );
});

export default PlaylistPitcher;
