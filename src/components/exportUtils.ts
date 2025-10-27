import type { TranscriptionResult } from '~/types.ts';

const formatTimestamp = (totalSeconds: number, format: 'lrc' | 'srt'): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const milliseconds = Math.round((totalSeconds - Math.floor(totalSeconds)) * 1000);

    if (format === 'lrc') {
        const centiseconds = Math.round(milliseconds / 10);
        return `[${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}]`;
    }
    
    // srt format
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')},${milliseconds.toString().padStart(3, '0')}`;
};

const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};

export const exportToTxt = (result: TranscriptionResult) => {
    const content = result.lines.map(line => line.text).join('\n');
    triggerDownload(content, 'lyrics.txt', 'text/plain');
};

export const exportToLrc = (result: TranscriptionResult) => {
    const content = result.lines
        .map(line => `${formatTimestamp(line.startTime, 'lrc')}${line.text}`)
        .join('\n');
    triggerDownload(content, 'lyrics.lrc', 'text/plain');
};

export const exportToSrt = (result: TranscriptionResult) => {
    const content = result.lines
        .map((line, index) => {
            const start = formatTimestamp(line.startTime, 'srt');
            const end = formatTimestamp(line.endTime, 'srt');
            return `${index + 1}\n${start} --> ${end}\n${line.text}\n`;
        })
        .join('\n');
    triggerDownload(content, 'lyrics.srt', 'application/x-subrip');
};
