import React, { useState, useCallback } from 'react';
import type { SmartLinkData, ArtistLink, Platform } from '~/types.ts';
import { discoverArtistLinks } from '~/services/geminiService.ts';
import { SmartLinkPreview } from '~/components/SmartLinkPreview.tsx';
import { getGeneratedHtml } from '~/components/GeneratedHtml.ts';
import { platformConfig } from '~/components/icons/platformConfig.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import { Header } from '~/components/Header.tsx';

const PLACEHOLDER_TEXT = `e.g., https://open.spotify.com/artist/... or https://www.instagram.com/artistname/`;

const SmartLinkCreator = React.memo(() => {
    const { data: smartLinkData, isLoading, error, analyze, setData: setSmartLinkData } = useArtistAnalyzer(discoverArtistLinks);
    const [artistUrl, setArtistUrl] = useState('');
    const [inputError, setInputError] = useState<string|null>(null);
    const [copied, setCopied] = useState(false);

    const handleDiscoverLinks = useCallback(() => {
        const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
        if (!artistUrl.trim() || !urlPattern.test(artistUrl)) {
            setInputError("Please enter a valid artist URL.");
            return;
        }
        setInputError(null);
        analyze(artistUrl);
    }, [artistUrl, analyze]);

    const handleDataChange = (field: keyof SmartLinkData, value: any) => {
        if (smartLinkData) {
            setSmartLinkData({ ...smartLinkData, [field]: value });
        }
    };
    
    const handleLinkChange = (index: number, field: keyof ArtistLink, value: string) => {
        if (smartLinkData) {
            const newLinks = [...smartLinkData.links];
            newLinks[index] = { ...newLinks[index], [field]: value as any };
            handleDataChange('links', newLinks);
        }
    };

    const addLink = () => {
        if (smartLinkData) {
            const newLinks: ArtistLink[] = [...smartLinkData.links, { platform: 'Other', url: '' }];
            handleDataChange('links', newLinks);
        }
    };

    const removeLink = (index: number) => {
        if (smartLinkData) {
            const newLinks = smartLinkData.links.filter((_, i) => i !== index);
            handleDataChange('links', newLinks);
        }
    };
    
    const handleCopyHtml = () => {
        if(smartLinkData){
            const html = getGeneratedHtml(smartLinkData);
            navigator.clipboard.writeText(html);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };
    
    const displayError = inputError || error;

    const renderEditor = () => {
        if (!smartLinkData) return null;

        return (
            <div className="space-y-6">
                <div>
                    <label htmlFor="artistName" className="block text-sm font-medium text-gray-300">Artist Name</label>
                    <input type="text" id="artistName" value={smartLinkData.artistName} onChange={(e) => handleDataChange('artistName', e.target.value)} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg"/>
                </div>
                 <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-gray-300">Bio</label>
                    <textarea id="bio" value={smartLinkData.bio} onChange={(e) => handleDataChange('bio', e.target.value)} rows={2} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg"></textarea>
                </div>
                <div>
                    <label htmlFor="profilePictureUrl" className="block text-sm font-medium text-gray-300">Profile Picture URL</label>
                    <input type="text" id="profilePictureUrl" value={smartLinkData.profilePictureUrl} onChange={(e) => handleDataChange('profilePictureUrl', e.target.value)} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg"/>
                </div>

                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-200">Links</h3>
                    {smartLinkData.links.map((link, index) => (
                        <div key={index} className="bg-zinc-800 p-3 rounded-lg border border-zinc-700 space-y-2">
                            <div className="flex items-center gap-2">
                               <select value={link.platform} onChange={(e) => handleLinkChange(index, 'platform', e.target.value)} className="p-2 bg-black border border-zinc-600 rounded-lg text-sm">
                                   {Object.keys(platformConfig).map(p => <option key={p} value={p}>{p}</option>)}
                               </select>
                               <input type="url" value={link.url} onChange={(e) => handleLinkChange(index, 'url', e.target.value)} placeholder="https://..." className="flex-grow p-2 bg-black border border-zinc-600 rounded-lg text-sm"/>
                               <button onClick={() => removeLink(index)} className="text-red-400 hover:text-red-300 p-2 rounded-md bg-red-900/50 hover:bg-red-900/80">&times;</button>
                            </div>
                        </div>
                    ))}
                    <button onClick={addLink} className="text-sm font-semibold text-[#00ff00] hover:text-green-400">+ Add Link</button>
                </div>
                
                <button onClick={handleCopyHtml} className={`w-full font-bold py-3 px-4 rounded-lg transition ${copied ? 'bg-green-600 text-white' : 'bg-[#00ff00] text-black hover:bg-green-400'}`}>
                    {copied ? 'Copied to Clipboard!' : 'Copy HTML Code'}
                </button>
            </div>
        );
    };

    return (
        <>
            <Header title="Smart Link Creator" subtitle="Instantly generate a customizable 'link-in-bio' page and get the embeddable HTML code." />
            
            {/* Input Section */}
            {!smartLinkData && (
                 <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
                    <label htmlFor="artist-url" className="block text-lg font-semibold text-gray-300 mb-3">
                        Enter Artist's Public URL to Begin
                    </label>
                    <input
                        id="artist-url"
                        type="text"
                        value={artistUrl}
                        onChange={(e) => setArtistUrl(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !isLoading && artistUrl.trim() && handleDiscoverLinks()}
                        placeholder={PLACEHOLDER_TEXT}
                        className="w-full p-4 bg-black border border-zinc-700 rounded-lg text-gray-300 placeholder-zinc-600 focus:ring-2 focus:ring-[#00ff00]"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleDiscoverLinks}
                        disabled={isLoading || !artistUrl.trim()}
                        className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                    >
                        {isLoading ? 'Discovering Links...' : 'Create Smart Link Page'}
                    </button>
                </div>
            )}
            
            {displayError && <div className="mt-4 bg-red-900/50 text-red-300 p-3 rounded-lg">{displayError}</div>}

            {isLoading && !smartLinkData && (
                <div className="text-center py-12">
                     <h3 className="text-xl font-semibold text-gray-300">Finding Links...</h3>
                     <p className="text-gray-400">Our AI is creating your smart link page blueprint.</p>
                </div>
            )}

            {/* Editor & Preview Section */}
            {smartLinkData && (
                <div className="grid lg:grid-cols-2 gap-8 mt-8">
                    <div className="bg-zinc-950 p-6 rounded-lg border border-zinc-800">{renderEditor()}</div>
                    <div><SmartLinkPreview data={smartLinkData} /></div>
                </div>
            )}
        </>
    );
});

export default SmartLinkCreator;
