import React, { useState, useCallback } from 'react';
import { researchArtistForPR, generateBio, generateStoryAngles, generatePitchEmail } from '~/services/geminiService.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { NewspaperIcon } from '~/components/icons/NewspaperIcon.tsx';
import { Header } from '~/components/Header.tsx';

const PLACEHOLDER_TEXT = `e.g., https://open.spotify.com/artist/... or https://www.instagram.com/artistname/`;

const GeneratorCard = ({ title, children, onGenerate, isLoading, buttonText, disabled }: any) => (
    <div className="bg-zinc-900 p-4 rounded-lg border border-zinc-800">
        <h3 className="text-lg font-semibold text-gray-300 mb-3">{title}</h3>
        <div className="space-y-4">
            {children}
        </div>
        <button
            onClick={onGenerate}
            disabled={isLoading || disabled}
            className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-2 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_10px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
        >
            {isLoading ? 'Generating...' : buttonText}
        </button>
    </div>
);


const PRToolkit: React.FC = () => {
    const [artistUrl, setArtistUrl] = useState('');
    const [artistInfo, setArtistInfo] = useState<string | null>(null);
    const [isResearching, setIsResearching] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // State for Bio Generator
    const [bioTone, setBioTone] = useState('Professional');
    const [bioLength, setBioLength] = useState('Medium (1 paragraph)');
    const [isGeneratingBio, setIsGeneratingBio] = useState(false);
    const [generatedBio, setGeneratedBio] = useState('');

    // State for Story Angle Generator
    const [storyTopic, setStoryTopic] = useState('');
    const [isGeneratingAngles, setIsGeneratingAngles] = useState(false);
    const [generatedAngles, setGeneratedAngles] = useState<string[]>([]);

    // State for Pitch Email Assistant
    const [pitchRecipient, setPitchRecipient] = useState('Music Blogger');
    const [pitchTopic, setPitchTopic] = useState('');
    const [isGeneratingPitch, setIsGeneratingPitch] = useState(false);
    const [generatedPitch, setGeneratedPitch] = useState<{ subject: string; body: string } | null>(null);
    
    const handleResearch = useCallback(async () => {
        const urlPattern = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
        if (!artistUrl.trim() || !urlPattern.test(artistUrl)) {
            setError("Please enter a valid artist URL.");
            return;
        }
        setIsResearching(true);
        setError(null);
        setArtistInfo(null);
        
        const [info, researchError] = await researchArtistForPR(artistUrl);
        
        setIsResearching(false);
        if (researchError) {
            setError(researchError.message);
        } else {
            setArtistInfo(info);
        }
    }, [artistUrl]);

    const handleGenerateBio = useCallback(async () => {
        if (!artistInfo) return;
        setIsGeneratingBio(true);
        setError(null);
        const [bio, bioError] = await generateBio(artistInfo, bioTone, bioLength);
        setIsGeneratingBio(false);
        if (bioError) {
            setError(bioError.message);
        } else {
            setGeneratedBio(bio || '');
        }
    }, [artistInfo, bioTone, bioLength]);

    const handleGenerateAngles = useCallback(async () => {
        if (!artistInfo || !storyTopic) return;
        setIsGeneratingAngles(true);
        setError(null);
        const [angles, anglesError] = await generateStoryAngles(artistInfo, storyTopic);
        setIsGeneratingAngles(false);
        if (anglesError) {
            setError(anglesError.message);
        } else {
            setGeneratedAngles(angles || []);
        }
    }, [artistInfo, storyTopic]);

    const handleGeneratePitch = useCallback(async () => {
        if (!artistInfo || !pitchTopic) return;
        setIsGeneratingPitch(true);
        setError(null);
        const [pitch, pitchError] = await generatePitchEmail(artistInfo, pitchTopic, pitchRecipient);
        setIsGeneratingPitch(false);
        if (pitchError) {
            setError(pitchError.message);
        } else {
            setGeneratedPitch(pitch);
        }
    }, [artistInfo, pitchTopic, pitchRecipient]);
    
    const renderInitialView = () => (
         <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
            <label htmlFor="artist-url-pr" className="block text-lg font-semibold text-gray-300 mb-3">
                Enter Artist URL to Power the PR Toolkit
            </label>
            <input
                id="artist-url-pr"
                type="text"
                value={artistUrl}
                onChange={(e) => setArtistUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !isResearching && artistUrl.trim() && handleResearch()}
                placeholder={PLACEHOLDER_TEXT}
                className="w-full p-4 bg-black border border-zinc-700 rounded-lg text-gray-300 placeholder-zinc-600 focus:ring-2 focus:ring-[#00ff00]"
                disabled={isResearching}
            />
            <button
                onClick={handleResearch}
                disabled={isResearching || !artistUrl.trim()}
                className="mt-4 w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
            >
                {isResearching ? 'Researching Artist...' : 'Analyze for PR'}
            </button>
            {error && <div className="mt-4 bg-red-900/50 text-red-300 p-3 rounded-lg">{error}</div>}
        </div>
    );

    const renderToolkit = () => (
         <div className="space-y-8">
            <InsightCard title="Artist PR Profile" icon={<NewspaperIcon className="w-6 h-6" />}>
                <p className="text-sm text-gray-400">{artistInfo}</p>
                <button onClick={() => setArtistInfo(null)} className="text-sm mt-2 text-[#00ff00] hover:underline">Analyze a different artist</button>
            </InsightCard>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Bio Generator */}
                <GeneratorCard title="Biography Generator" onGenerate={handleGenerateBio} isLoading={isGeneratingBio} buttonText="Generate Bio">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-300">Tone</label>
                            <select value={bioTone} onChange={e => setBioTone(e.target.value)} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg">
                                <option>Professional</option>
                                <option>Casual & Fun</option>
                                <option>Edgy & Mysterious</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-300">Length</label>
                            <select value={bioLength} onChange={e => setBioLength(e.target.value)} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg">
                                <option>Short (1-2 sentences)</option>
                                <option>Medium (1 paragraph)</option>
                                <option>Long (3+ paragraphs)</option>
                            </select>
                        </div>
                    </div>
                    {generatedBio && <textarea readOnly value={generatedBio} rows={6} className="mt-2 w-full p-2 bg-zinc-950 border border-zinc-800 rounded-lg text-gray-300 text-sm" />}
                </GeneratorCard>

                 {/* Story Angle Generator */}
                <GeneratorCard title="Story Angle Generator" onGenerate={handleGenerateAngles} isLoading={isGeneratingAngles} buttonText="Generate Angles" disabled={!storyTopic.trim()}>
                    <div>
                        <label className="text-sm font-medium text-gray-300">What's new? (Topic for the pitch)</label>
                        <input type="text" value={storyTopic} onChange={e => setStoryTopic(e.target.value)} placeholder="e.g., My new single 'Electric Dreams'" className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg" />
                    </div>
                    {generatedAngles.length > 0 && (
                        <ul className="list-disc list-inside space-y-2 text-sm text-gray-300 p-2 bg-zinc-950 rounded-md">
                           {generatedAngles.map((angle, i) => <li key={i}>{angle}</li>)}
                        </ul>
                    )}
                </GeneratorCard>
            </div>

             {/* Pitch Email Assistant */}
            <GeneratorCard title="Pitch Email Assistant" onGenerate={handleGeneratePitch} isLoading={isGeneratingPitch} buttonText="Generate Pitch Email" disabled={!pitchTopic.trim()}>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-sm font-medium text-gray-300">Recipient</label>
                        <select value={pitchRecipient} onChange={e => setPitchRecipient(e.target.value)} className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg">
                            <option>Music Blogger</option>
                            <option>Playlist Curator</option>
                            <option>A&R Scout</option>
                            <option>Radio Host</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-medium text-gray-300">Topic</label>
                        <input type="text" value={pitchTopic} onChange={e => setPitchTopic(e.target.value)} placeholder="e.g., Submission for 'Indie Vibes' playlist" className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg" />
                    </div>
                </div>
                 {generatedPitch && (
                    <div className="mt-2 space-y-4 bg-zinc-950 p-4 rounded-lg">
                        <input readOnly value={generatedPitch.subject} className="w-full p-2 bg-black border border-zinc-700 rounded-lg font-semibold text-sm" />
                        <textarea readOnly value={generatedPitch.body} rows={10} className="w-full p-2 bg-black border border-zinc-700 rounded-lg text-sm" />
                    </div>
                 )}
            </GeneratorCard>

            {error && <div className="mt-4 bg-red-900/50 text-red-300 p-3 rounded-lg">{error}</div>}
        </div>
    );

    return (
        <>
            <Header title="AI PR Toolkit" subtitle="Generate press releases, bios, story angles, and pitch emails from a single artist URL." />
            {artistInfo ? renderToolkit() : renderInitialView()}
        </>
    );
};

export default PRToolkit;
