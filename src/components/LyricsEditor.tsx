import React, { useState, useEffect, useRef } from 'react';
import type { TranscriptionResult, LyricsLine } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { exportToLrc, exportToSrt, exportToTxt } from '~/components/exportUtils.ts';

interface LyricsEditorProps {
    initialResult: TranscriptionResult;
    audioUrl: string;
}

export const LyricsEditor: React.FC<LyricsEditorProps> = ({ initialResult, audioUrl }) => {
    const [lyrics, setLyrics] = useState<LyricsLine[]>(initialResult.lines);
    const [currentTime, setCurrentTime] = useState(0);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const audio = audioRef.current;
        const handleTimeUpdate = () => {
            if (audio) {
                setCurrentTime(audio.currentTime);
            }
        };
        audio?.addEventListener('timeupdate', handleTimeUpdate);
        return () => audio?.removeEventListener('timeupdate', handleTimeUpdate);
    }, []);
    
    const handleLyricChange = (index: number, newText: string) => {
        const updatedLyrics = [...lyrics];
        updatedLyrics[index].text = newText;
        setLyrics(updatedLyrics);
    };

    const formatTime = (timeInSeconds: number) => {
        const minutes = Math.floor(timeInSeconds / 60).toString().padStart(2, '0');
        const seconds = Math.floor(timeInSeconds % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    };
    
    return (
        <InsightCard title="Transcription Editor" icon={<span>📝</span>}>
            <div className="sticky top-0 bg-zinc-900 p-4 rounded-lg z-10 mb-4 border border-zinc-700">
                <audio ref={audioRef} src={audioUrl} controls className="w-full"></audio>
            </div>
             <div className="flex gap-2 mb-4">
                <button onClick={() => exportToTxt({ lines: lyrics })} className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold rounded-md">Export .txt</button>
                <button onClick={() => exportToLrc({ lines: lyrics })} className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold rounded-md">Export .lrc</button>
                <button onClick={() => exportToSrt({ lines: lyrics })} className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-sm font-semibold rounded-md">Export .srt</button>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
                {lyrics.map((line, index) => {
                    const isActive = currentTime >= line.startTime && currentTime <= line.endTime;
                    return (
                        <div key={index} className={`flex items-start gap-3 p-2 rounded-lg transition-colors ${isActive ? 'bg-green-950/50' : ''}`}>
                            <div className="font-mono text-xs text-zinc-500 pt-2 w-12 text-center">
                                {formatTime(line.startTime)}
                            </div>
                            <input
                                type="text"
                                value={line.text}
                                onChange={(e) => handleLyricChange(index, e.target.value)}
                                className={`w-full bg-transparent p-1 border-b-2 outline-none transition-colors ${isActive ? 'border-[#00ff00] text-green-300' : 'border-zinc-700 hover:border-zinc-500 focus:border-[#00ff00]'}`}
                            />
                        </div>
                    );
                })}
            </div>
        </InsightCard>
    );
};
