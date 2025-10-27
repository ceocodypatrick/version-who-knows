import React from 'react';
import type { VisualConceptResult } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';

interface VisualConceptDisplayProps {
  result: VisualConceptResult;
}

export const VisualConceptDisplay: React.FC<VisualConceptDisplayProps> = ({ result }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-center text-gray-100">{result.title}</h2>
      
      <div className="grid lg:grid-cols-2 gap-6">
        <div>
            <InsightCard title="Generated Key Visual" icon={<span>🖼️</span>}>
                <img
                    src={`data:image/jpeg;base64,${result.backgroundImageBase64}`}
                    alt="AI-generated visual concept"
                    className="rounded-lg shadow-lg w-full"
                />
            </InsightCard>
        </div>
        
        <div className="space-y-6">
          <InsightCard title="Creative Direction" icon={<span>💡</span>}>
            <p className="text-gray-300 text-sm">{result.description}</p>
          </InsightCard>

          <InsightCard title="Color Palette" icon={<span>🎨</span>}>
            <div className="flex gap-2">
              {result.colorPalette.map((color, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div style={{ backgroundColor: color }} className="w-full h-12 rounded-md border-2 border-zinc-700"></div>
                  <span className="text-xs mt-2 font-mono text-gray-400">{color}</span>
                </div>
              ))}
            </div>
          </InsightCard>
        </div>
      </div>

      <InsightCard title="Motion & Elements" icon={<span>🎬</span>}>
        <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm">
          {result.motionElements.map((element, index) => (
            <li key={index}>{element}</li>
          ))}
        </ul>
      </InsightCard>

      {result.script && result.script.length > 0 && (
        <InsightCard title="Promo Clip Script" icon={<span>📜</span>}>
          <div className="space-y-4">
            {result.script.map((shot, index) => (
              <div key={index} className="p-3 bg-zinc-900 rounded-md border-l-4 border-[#00ff00]">
                <p className="font-semibold text-gray-200">Shot {shot.shot}: <span className="text-gray-400 font-normal">{shot.description}</span></p>
                {shot.overlayText && <p className="text-sm mt-1 text-green-300">Overlay: "{shot.overlayText}"</p>}
              </div>
            ))}
          </div>
        </InsightCard>
      )}
    </div>
  );
};
