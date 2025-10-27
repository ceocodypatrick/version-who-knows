import React from 'react';

interface AudienceInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const PLACEHOLDER_TEXT = `Enter artist's Spotify, Instagram, or other public URL...`;

const AudienceInput = React.memo(({ value, onChange, onSubmit, isLoading }: AudienceInputProps) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading && value.trim()) {
      onSubmit();
    }
  };
  
  return (
    <div className="relative my-8">
       <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-zinc-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
      </svg>
      <input
        id="artist-url"
        type="text"
        value={value}
        onChange={onChange}
        onKeyPress={handleKeyPress}
        placeholder={PLACEHOLDER_TEXT}
        className="w-full p-4 pl-12 pr-48 bg-zinc-900 border-2 border-zinc-700 rounded-full text-lg text-gray-300 placeholder-zinc-500 focus:ring-2 focus:ring-[#00ff00] focus:border-[#00ff00] transition duration-200"
        disabled={isLoading}
        aria-label="Artist URL Input"
      />
      <button
        onClick={onSubmit}
        disabled={isLoading || !value.trim()}
        className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center bg-[#00ff00] text-black font-bold py-2.5 px-8 rounded-full transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Analyzing...
          </>
        ) : (
          'Generate'
        )}
      </button>
    </div>
  );
});

export default AudienceInput;
