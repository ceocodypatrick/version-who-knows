import React, { useState, useMemo } from 'react';
import { InsightCard } from '~/components/InsightCard.tsx';
import { CalculatorIcon } from '~/components/icons/CalculatorIcon.tsx';
import { Header } from '~/components/Header.tsx';

const PLATFORM_RATES: Record<string, number> = {
  'spotify': 0.0033,
  'apple': 0.008,
  'youtube': 0.00069,
  'amazon': 0.004,
  'tidal': 0.01284,
  'custom': 0.005,
};

const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(value);
};

const RoyaltyCalculator = React.memo(() => {
    const [streams, setStreams] = useState<number>(1000000);
    const [platform, setPlatform] = useState<string>('spotify');
    const [payoutRate, setPayoutRate] = useState<number>(PLATFORM_RATES['spotify']);
    
    const [distroFee, setDistroFee] = useState<number>(15);
    const [labelSplit, setLabelSplit] = useState<number>(50);
    const [managerFee, setManagerFee] = useState<number>(20);

    const handlePlatformChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newPlatform = e.target.value;
        setPlatform(newPlatform);
        setPayoutRate(PLATFORM_RATES[newPlatform]);
    };
    
    const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPlatform('custom');
        setPayoutRate(Number(e.target.value));
    };

    const calculations = useMemo(() => {
        const gross = streams * payoutRate;
        const distroCut = gross * (distroFee / 100);
        const afterDistro = gross - distroCut;
        const labelCut = afterDistro * (labelSplit / 100);
        const afterLabel = afterDistro - labelCut;
        const managerCut = afterLabel * (managerFee / 100);
        const artistTake = afterLabel - managerCut;
        return { gross, distroCut, afterDistro, labelCut, afterLabel, managerCut, artistTake };
    }, [streams, payoutRate, distroFee, labelSplit, managerFee]);

    const InputSlider = ({ label, value, onChange, min, max, step, unit, unitPlacement = 'end' }: any) => (
        <div>
            <label className="block text-sm font-medium text-gray-300">{label}</label>
            <div className="flex items-center space-x-4 mt-2">
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={onChange}
                    className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-[#00ff00]"
                />
                <span className="text-sm font-semibold text-[#00ff00] w-20 text-right">
                    {unitPlacement === 'start' && unit}{value}{unitPlacement === 'end' && unit}
                </span>
            </div>
        </div>
    );
    
    return (
      <>
        <Header title="Streaming Royalty Calculator" subtitle="Estimate potential earnings from music streams after various industry cuts." />
        <InsightCard title="Interactive Calculator" icon={<CalculatorIcon className="w-6 h-6" />}>
            <div className="grid md:grid-cols-2 gap-8">
                {/* Controls */}
                <div className="space-y-6">
                    <div>
                        <label htmlFor="streams" className="block text-sm font-medium text-gray-300">Number of Streams</label>
                        <input
                            type="number"
                            id="streams"
                            value={streams}
                            onChange={e => setStreams(Number(e.target.value))}
                            className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg text-gray-300 focus:ring-2 focus:ring-[#00ff00] focus:border-[#00ff00] transition"
                        />
                    </div>
                    
                    <div>
                        <label htmlFor="platform" className="block text-sm font-medium text-gray-300">Platform (Avg. Payout)</label>
                        <select 
                            id="platform" 
                            value={platform}
                            onChange={handlePlatformChange}
                            className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg text-gray-300 focus:ring-2 focus:ring-[#00ff00] focus:border-[#00ff00] transition">
                            <option value="spotify">Spotify (~$0.0033)</option>
                            <option value="apple">Apple Music (~$0.008)</option>
                            <option value="tidal">Tidal (~$0.0128)</option>
                            <option value="amazon">Amazon Music (~$0.004)</option>
                            <option value="youtube">YouTube Music (~$0.00069)</option>
                            <option value="custom">Custom Rate</option>
                        </select>
                    </div>

                    <InputSlider label="Payout Rate / Stream" value={payoutRate} onChange={handleRateChange} min="0.0005" max="0.02" step="0.0001" unit="$" unitPlacement="start" />
                    <InputSlider label="Distribution Fee" value={distroFee} onChange={(e: any) => setDistroFee(e.target.value)} min="0" max="30" step="1" unit="%" />
                    <InputSlider label="Label / Partner Split" value={labelSplit} onChange={(e: any) => setLabelSplit(e.target.value)} min="0" max="100" step="1" unit="%" />
                    <InputSlider label="Manager Fee" value={managerFee} onChange={(e: any) => setManagerFee(e.target.value)} min="0" max="25" step="1" unit="%" />

                </div>

                {/* Results */}
                <div className="bg-zinc-900 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-200 mb-4">Earnings Breakdown</h4>
                    <div className="space-y-3 text-gray-300">
                        <div className="flex justify-between items-center">
                            <span>Gross Revenue</span>
                            <span className="font-semibold">{formatCurrency(calculations.gross)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-zinc-800 pt-3">
                            <span className="text-red-400">(-) Distribution Fee ({distroFee}%)</span>
                            <span className="text-red-400 font-semibold">-{formatCurrency(calculations.distroCut)}</span>
                        </div>
                         <div className="flex justify-between items-center border-t border-zinc-800 pt-3">
                            <span>Revenue After Distribution</span>
                            <span className="font-semibold">{formatCurrency(calculations.afterDistro)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-zinc-800 pt-3">
                            <span className="text-red-400">(-) Label / Partner Split ({labelSplit}%)</span>
                            <span className="text-red-400 font-semibold">-{formatCurrency(calculations.labelCut)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-zinc-800 pt-3">
                            <span>Revenue After Label</span>
                            <span className="font-semibold">{formatCurrency(calculations.afterLabel)}</span>
                        </div>
                         <div className="flex justify-between items-center border-t border-zinc-800 pt-3">
                            <span className="text-red-400">(-) Manager Fee ({managerFee}%)</span>
                            <span className="text-red-400 font-semibold">-{formatCurrency(calculations.managerCut)}</span>
                        </div>
                        <div className="flex justify-between items-center border-t-2 border-[#00ff00] pt-4 mt-4">
                            <span className="text-xl font-bold text-[#00ff00]">Your Estimated Take</span>
                            <span className="text-xl font-bold text-[#00ff00]">{formatCurrency(calculations.artistTake)}</span>
                        </div>
                    </div>
                </div>
            </div>
            <p className="text-xs text-zinc-500 mt-6 text-center">
                Disclaimer: This is an educational estimate. Actual royalties are subject to complex factors including territory, subscription type, and specific agreements.
            </p>
        </InsightCard>
      </>
    );
});

export default RoyaltyCalculator;