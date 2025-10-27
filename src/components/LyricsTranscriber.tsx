import React, { useState, useCallback, useRef } from 'react';
import { transcribeAudio } from '~/services/geminiService.ts';
import type { TranscriptionResult } from '~/types.ts';
import { LyricsEditor } from '~/components/LyricsEditor.tsx';
import { MicrophoneIcon } from '~/components/icons/MicrophoneIcon.tsx';
import { Header } from '~/components/Header.tsx';

const ACCEPTED_AUDIO_TYPES = 'audio/mpeg,audio/wav,audio/x-m4a,audio/flac';

const LyricsTranscriber: React.FC = () => {
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [result, setResult] = useState<TranscriptionResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!ACCEPTED_AUDIO_TYPES.includes(file.type)) {
                setError(`Invalid file type. Please upload MP3, WAV, M4A, or FLAC.`);
                return;
            }
            setAudioFile(file);
            setAudioUrl(URL.createObjectURL(file));
            setError(null);
            setResult(null);
        }
    };

    const handleTranscribe = useCallback(async () => {
        if (!audioFile) {
            setError("Please upload an audio file first.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setResult(null);

        const [transcriptionResult, transcriptionError] = await transcribeAudio(audioFile);

        setIsLoading(false);
        if (transcriptionError) {
            setError(transcriptionError.message);
        } else {
            setResult(transcriptionResult);
        }
    }, [audioFile]);

    return (
        <>
            <Header title="AI Lyrics Transcriber" subtitle="Upload any audio file to get a precise, time-stamped lyric transcription." />
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800 shadow-lg">
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full md:w-auto px-6 py-3 border-2 border-dashed border-zinc-700 rounded-lg text-gray-400 hover:border-[#00ff00] hover:text-[#00ff00] transition text-center"
                    >
                        {audioFile ? `Selected: ${audioFile.name}` : 'Click to Upload Audio'}
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={ACCEPTED_AUDIO_TYPES}
                        onChange={handleFileChange}
                        className="hidden"
                    />
                    <div className="flex-grow w-full md:w-auto">
                        <button
                            onClick={handleTranscribe}
                            disabled={!audioFile || isLoading}
                            className="w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                        >
                             {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Transcribing...
                                </>
                            ) : (
                                <>
                                    <MicrophoneIcon className="w-5 h-5 mr-2" />
                                    Transcribe Lyrics
                                </>
                            )}
                        </button>
                    </div>
                </div>
                <p className="text-xs text-zinc-500 text-center mt-3">
                    Supported formats: MP3, WAV, M4A, FLAC.
                </p>
            </div>

            {error && <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg">{error}</div>}
            
            {isLoading && (
                 <div className="flex flex-col items-center justify-center text-center mt-12">
                    <svg className="animate-spin h-8 w-8 text-[#00ff00] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-300">AI is listening...</h3>
                    <p className="text-gray-400 max-w-md">Analyzing the audio and generating a timestamped transcript. This may take a minute for longer files.</p>
                </div>
            )}

            {result && audioUrl && !isLoading && (
                 <div className="mt-8 animate-fade-in">
                    <LyricsEditor initialResult={result} audioUrl={audioUrl} />
                 </div>
            )}
        </>
    );
};

export default LyricsTranscriber;
