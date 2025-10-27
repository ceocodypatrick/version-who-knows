import React, { useState } from 'react';
import { InsightCard } from '~/components/InsightCard.tsx';
import { DocumentTextIcon } from '~/components/icons/DocumentTextIcon.tsx';

interface ContractPreviewProps {
    text: string;
    isLoading: boolean;
    onReset: () => void;
}

export const ContractPreview: React.FC<ContractPreviewProps> = ({ text, isLoading, onReset }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <InsightCard title="Generated Agreement" icon={<DocumentTextIcon className="w-6 h-6" />}>
            <div className="relative min-h-[500px] h-full overflow-y-auto bg-black rounded-lg p-6 border border-zinc-800">
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/80 rounded-lg z-10">
                        <div className="text-center">
                            <svg className="animate-spin h-8 w-8 text-[#00ff00] mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <p className="mt-2 text-gray-300 font-semibold">AI is drafting your agreement...</p>
                        </div>
                    </div>
                )}
                
                {!isLoading && !text && (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-gray-400 text-center">Your generated contract will appear here.</p>
                    </div>
                )}

                {text && (
                    <pre className="text-sm text-gray-300 whitespace-pre-wrap font-sans">
                        {text}
                    </pre>
                )}
            </div>
            
            {text && !isLoading && (
              <div className='flex gap-2 mt-4'>
                <button
                    onClick={handleCopy}
                    className={`flex-grow font-bold py-3 px-4 rounded-lg transition ${copied ? 'bg-green-600 text-white' : 'bg-[#00ff00] text-black hover:bg-green-400'}`}
                >
                    {copied ? 'Copied!' : 'Copy Text'}
                </button>
                 <button
                    onClick={onReset}
                    className="flex-shrink-0 font-bold py-3 px-4 rounded-lg transition bg-zinc-800 hover:bg-zinc-700"
                >
                    Reset
                </button>
              </div>
            )}
        </InsightCard>
    );
};
