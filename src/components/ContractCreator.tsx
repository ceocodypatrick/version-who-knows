import React, { useState, useCallback } from 'react';
import type { ContractData } from '~/types.ts';
import { generateContractText } from '~/services/geminiService.ts';
import { ContractForm } from '~/components/ContractForm.tsx';
import { ContractPreview } from '~/components/ContractPreview.tsx';
import { useArtistAnalyzer } from '~/hooks/useArtistAnalyzer.ts';
import { Header } from '~/components/Header.tsx';


const INITIAL_DATA: ContractData = {
    type: 'Songwriter Split Sheet',
    projectName: '',
    collaborators: [
        { name: '', role: 'Songwriter/Producer', split: 50 },
        { name: '', role: 'Songwriter', split: 50 },
    ],
    recoupableExpenses: '',
    additionalTerms: '',
};

const ContractCreator = React.memo(() => {
    const [contractData, setContractData] = useState<ContractData>(INITIAL_DATA);
    const { data: generatedText, isLoading, error: generationError, analyze: generate, setData: setGeneratedText } = useArtistAnalyzer(generateContractText);
    const [inputError, setInputError] = useState<string | null>(null);

    const handleGenerate = useCallback(() => {
        setInputError(null);

        const totalSplit = contractData.collaborators.reduce((sum, c) => sum + Number(c.split || 0), 0);
        if (totalSplit !== 100) {
            setInputError('The total royalty split must equal 100%.');
            return;
        }

        if(!contractData.projectName.trim()){
            setInputError('Please enter a project or song title.');
            return;
        }

        generate(contractData);
    }, [contractData, generate]);
    
    const displayError = inputError || generationError;
    
    const resetForm = () => {
      setContractData(INITIAL_DATA);
      setGeneratedText(null);
      setInputError(null);
    }

    return (
      <>
        <Header title="Smart Contract Generator" subtitle="Draft simple, clear agreements for your musical collaborations in seconds." />
        <div className="grid lg:grid-cols-2 gap-8">
            <ContractForm
                data={contractData}
                setData={setContractData}
                onGenerate={handleGenerate}
                isLoading={isLoading}
                error={displayError}
            />
            <ContractPreview
                text={generatedText || ''}
                isLoading={isLoading}
                onReset={resetForm}
            />
        </div>
      </>
    );
});

export default ContractCreator;
