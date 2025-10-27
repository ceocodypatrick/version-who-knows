import React, { useMemo } from 'react';
import type { ContractData, Collaborator } from '~/types.ts';
import { InsightCard } from '~/components/InsightCard.tsx';
import { DocumentTextIcon } from '~/components/icons/DocumentTextIcon.tsx';

interface ContractFormProps {
    data: ContractData;
    setData: React.Dispatch<React.SetStateAction<ContractData>>;
    onGenerate: () => void;
    isLoading: boolean;
    error: string | null;
}

export const ContractForm: React.FC<ContractFormProps> = ({ data, setData, onGenerate, isLoading, error }) => {
    
    const handleDataChange = (field: keyof ContractData, value: any) => {
        setData(prev => ({...prev, [field]: value }));
    };

    const handleCollaboratorChange = (index: number, field: keyof Collaborator, value: string | number) => {
        const newCollaborators = [...data.collaborators];
        const collaborator = { ...newCollaborators[index] };
        if (field === 'split') {
            collaborator[field] = Math.max(0, Math.min(100, Number(value)));
        } else {
            collaborator[field] = value as string;
        }
        newCollaborators[index] = collaborator;
        handleDataChange('collaborators', newCollaborators);
    };
    
    const addCollaborator = () => {
        const newCollaborators: Collaborator[] = [...data.collaborators, { name: '', role: '', split: 0 }];
        handleDataChange('collaborators', newCollaborators);
    };

    const removeCollaborator = (index: number) => {
        if (data.collaborators.length <= 1) return;
        const newCollaborators = data.collaborators.filter((_, i) => i !== index);
        handleDataChange('collaborators', newCollaborators);
    };
    
    const totalSplit = useMemo(() => {
       return data.collaborators.reduce((sum, c) => sum + Number(c.split || 0), 0);
    }, [data.collaborators]);

    return (
        <InsightCard title="Agreement Details" icon={<DocumentTextIcon className="w-6 h-6" />}>
            <div className="space-y-6">
                <div>
                    <label htmlFor="contract-type" className="block text-sm font-medium text-gray-300">Agreement Type</label>
                    <select
                        id="contract-type"
                        value={data.type}
                        onChange={(e) => handleDataChange('type', e.target.value)}
                        className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg"
                    >
                        <option>Songwriter Split Sheet</option>
                        <option>Producer Agreement</option>
                        <option>Feature Artist Agreement</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="project-name" className="block text-sm font-medium text-gray-300">Project / Song Title</label>
                    <input
                        type="text"
                        id="project-name"
                        value={data.projectName}
                        onChange={(e) => handleDataChange('projectName', e.target.value)}
                        className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg"
                        placeholder="e.g., Midnight Grooves EP"
                    />
                </div>
                
                <div>
                    <h4 className="text-sm font-medium text-gray-300">Collaborators &amp; Splits</h4>
                     {data.collaborators.map((c, i) => (
                        <div key={i} className="mt-2 p-3 bg-zinc-900 rounded-lg border border-zinc-800">
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                               <input type="text" placeholder="Name" value={c.name} onChange={(e) => handleCollaboratorChange(i, 'name', e.target.value)} className="p-2 bg-zinc-800 border border-zinc-700 rounded text-sm w-full" />
                               <input type="text" placeholder="Role" value={c.role} onChange={(e) => handleCollaboratorChange(i, 'role', e.target.value)} className="p-2 bg-zinc-800 border border-zinc-700 rounded text-sm w-full" />
                               <input type="number" placeholder="Split %" value={c.split} onChange={(e) => handleCollaboratorChange(i, 'split', e.target.value)} className="p-2 bg-zinc-800 border border-zinc-700 rounded text-sm w-full" />
                           </div>
                           <button onClick={() => removeCollaborator(i)} disabled={data.collaborators.length <= 1} className="mt-2 text-xs text-red-400 hover:text-red-300 disabled:opacity-50 disabled:cursor-not-allowed">Remove</button>
                        </div>
                    ))}
                    <button onClick={addCollaborator} className="mt-2 text-sm font-semibold text-[#00ff00] hover:text-green-400">+ Add Collaborator</button>
                    <div className={`mt-2 text-sm font-bold ${totalSplit === 100 ? 'text-[#00ff00]' : 'text-amber-400'}`}>
                        Total Split: {totalSplit}%
                    </div>
                </div>

                <div>
                    <label htmlFor="recoup-expenses" className="block text-sm font-medium text-gray-300">Recoupable Expenses (Optional)</label>
                    <input
                        type="text"
                        id="recoup-expenses"
                        value={data.recoupableExpenses}
                        onChange={(e) => handleDataChange('recoupableExpenses', e.target.value)}
                        className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg"
                        placeholder="e.g., $500 producer fee, $1000 video budget"
                    />
                </div>

                 <div>
                    <label htmlFor="additional-terms" className="block text-sm font-medium text-gray-300">Additional Terms (Optional)</label>
                    <textarea
                        id="additional-terms"
                        rows={3}
                        value={data.additionalTerms}
                        onChange={(e) => handleDataChange('additionalTerms', e.target.value)}
                        className="mt-1 w-full p-2 bg-black border border-zinc-700 rounded-lg"
                        placeholder="e.g., Publishing rights, approval for sync licenses, etc."
                    />
                </div>
                
                {error && <div className="bg-red-900/50 text-red-300 p-3 rounded-lg text-sm">{error}</div>}

                <button
                    onClick={onGenerate}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center bg-[#00ff00] text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-[0_0_15px_#00ff00] disabled:bg-green-900/50 disabled:text-gray-500 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none"
                >
                     {isLoading ? 'Drafting...' : 'Generate Contract'}
                </button>
            </div>
        </InsightCard>
    );
};
