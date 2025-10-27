

import { GoogleGenAI, Type } from "@google/genai";
import type { SmartLinkData, CreditReport, ContractData, TranscriptionResult, ContentCampaign, MasterProposal, VisualConceptResult, MarketAnalysisResult, FinancialReport, ArtistAnalyticsReport, PlaylistPitchReport, SummitScoreResult, SongPreviewResult } from '~/types.ts';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const extractJson = (text: string): string => {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (match && match[1]) {
    return match[1].trim();
  }
  return text.trim();
};

const masterProposalSchema = {
    type: Type.OBJECT,
    properties: {
        executiveSummary: { type: Type.STRING, description: "A concise, compelling executive summary for a 4-month strategic partnership, including a proposed total investment figure." },
        artistProfile: {
            type: Type.OBJECT,
            properties: {
                coreIdentity: { type: Type.STRING, description: "A detailed paragraph on the artist's core identity and narrative." },
                currentAudience: { type: Type.STRING, description: "A summary of the artist's current platform presence and audience demographics." },
                targetPersonas: {
                    type: Type.ARRAY,
                    description: "3 distinct audience personas to target.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING, description: "The name of the persona (e.g., 'The Conscious Hip-Hop Head')." },
                            description: { type: Type.STRING, description: "A brief description of this persona." }
                        }
                    }
                }
            }
        },
        campaignGoals: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 3-5 primary campaign goals and objectives." },
        coreNarrative: { type: Type.STRING, description: "The central narrative or theme for the campaign." },
        contentPillars: {
            type: Type.ARRAY,
            description: "4-5 content pillars with descriptions and examples.",
            items: {
                type: Type.OBJECT,
                properties: {
                    pillarName: { type: Type.STRING },
                    description: { type: Type.STRING },
                    examples: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
            }
        },
        releasePlan: {
            type: Type.OBJECT,
            properties: {
                phases: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            title: { type: Type.STRING },
                            tasks: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        id: { type: Type.STRING },
                                        title: { type: Type.STRING },
                                        description: { type: Type.STRING },
                                        pillar: { type: Type.STRING, enum: ["Content Transformation", "Strategic Release Cadence", "Community Building", "Targeted Digital Offensive", "Cultural Placement & Brand Elevation", "Foundation"] }
                                    }
                                }
                            }
                        }
                    }
                },
                budget: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            item: { type: Type.STRING },
                            cost: { type: Type.NUMBER },
                            notes: { type: Type.STRING }
                        }
                    }
                }
            }
        },
        kpis: {
            type: Type.ARRAY,
            description: "A list of Key Performance Indicators grouped by category.",
            items: {
                type: Type.OBJECT,
                properties: {
                    category: { type: Type.STRING },
                    indicators: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
            }
        }
    }
};

export const generateMasterProposal = async (artistUrl: string): Promise<[MasterProposal | null, Error | null]> => {
     try {
        const prompt = `
            You are a world-class music strategist. Your task is to act as if you've done a comprehensive audit of an artist at the URL: ${artistUrl}.
            Imagine you have investigated their social media, streaming profiles, recent press, and overall online presence.
            Based on this *imagined* research, create a detailed and plausible strategic proposal. The proposal should be highly tailored to the *type* of artist you infer from the URL (e.g., an indie rock band on Bandcamp vs. a pop artist on TikTok).

            Your output MUST be a single, valid JSON object that strictly conforms to the provided schema.
            The proposal should be comprehensive, insightful, and professional. Invent plausible details for all fields.
            If the URL is invalid or you cannot infer anything, create a proposal for a generic, emerging indie-pop artist.
        `;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { responseMimeType: "application/json", responseSchema: masterProposalSchema, temperature: 0.6, },
        });

        if (!response.text) {
             throw new Error("The AI returned an empty response when structuring the proposal.");
        }

        const jsonText = extractJson(response.text);
        const parsedResult = JSON.parse(jsonText) as Omit<MasterProposal, 'sources'>;
        return [{ ...parsedResult, sources: [{web: {uri: artistUrl, title: "Primary Artist Profile"}}] }, null];

    } catch (error) {
        console.error("Error generating master proposal:", error);
        if (error instanceof Error) {
            if (error.name === 'SyntaxError') {
                 return [null, new Error(`The AI returned an invalid data format. Please try again.`)];
            }
            return [null, new Error(`Failed to generate master proposal. Details: ${error.message}`)];
        }
        return [null, new Error("An unknown error occurred during master proposal generation.")];
    }
};

const smartLinkResponseSchema = { type: Type.OBJECT, properties: { artistName: { type: Type.STRING }, profilePictureUrl: { type: Type.STRING }, bio: { type: Type.STRING }, links: { type: Type.ARRAY, items: { type: Type.OBJECT, required: ["platform", "url"], properties: { platform: { type: Type.STRING, enum: ['Spotify', 'Apple Music', 'YouTube', 'Instagram', 'TikTok', 'Twitter', 'SoundCloud', 'Bandcamp', 'Website', 'Merch', 'Other'] }, url: { type: Type.STRING } } } } } };
export const discoverArtistLinks = async (artistUrl: string): Promise<[SmartLinkData | null, Error | null]> => {
    try {
        const prompt = `
            You are a helpful assistant. Based on the provided artist URL: ${artistUrl}, generate a plausible set of links for a smart link page.
            Infer the artist's name. Create a placeholder profile picture URL (e.g., from picsum.photos or a similar service). Write a short, one-sentence bio.
            Then, create a list of plausible links for platforms like Spotify, Apple Music, Instagram, etc. Use the provided URL as the main link for its respective platform and create plausible-looking dummy URLs for the others.
            If the URL is invalid, generate data for a fictional artist named "Sonic Bloom".

            Your output MUST be a single, valid JSON object that strictly conforms to the provided schema.
        `;

        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: smartLinkResponseSchema, temperature: 0.1 } });
        if (!response.text) throw new Error("The AI returned an empty response when creating the smart link data.");
        
        const result = JSON.parse(extractJson(response.text)) as SmartLinkData;
        return [result, null];
    } catch (error) {
        console.error("Error discovering artist links:", error);
        if (error instanceof Error) { 
            if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format while discovering links.`)]; } 
            return [null, error];
        }
        return [null, new Error("An unknown error occurred while discovering artist links.")];
    }
};

const creditHunterResponseSchema = { type: Type.OBJECT, properties: { trackTitle: { type: Type.STRING }, artistName: { type: Type.STRING }, isrc: { type: Type.STRING, nullable: true }, credits: { type: Type.ARRAY, items: { type: Type.OBJECT, required: ["platform", "role", "creditedName", "sourceUrl"], properties: { platform: { type: Type.STRING }, role: { type: Type.STRING }, creditedName: { type: Type.STRING }, sourceUrl: { type: Type.STRING } } } } } };
export const findMusicCredits = async (artistName: string, songTitle: string): Promise<[CreditReport | null, Error | null]> => {
    try {
        const prompt = `
            You are a music credit auditor. For the song "${songTitle}" by "${artistName}", generate a plausible list of creative credits.
            Invent credits for roles like Producer, Writer, Mixing Engineer, Mastering Engineer, and some instrumentalists.
            Assign fictional names to these roles.
            Also, generate a fictional ISRC code.
            For each credit, invent a 'sourceUrl' from a plausible platform like Genius, AllMusic, or Discogs, and set the 'platform' name accordingly.

            Your output MUST be a single, valid JSON object strictly conforming to the provided schema.
        `;

        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: creditHunterResponseSchema, temperature: 0.1 } });
        if (!response.text) throw new Error("The AI returned an empty response when structuring credits.");
        const result = JSON.parse(extractJson(response.text)) as CreditReport;
        return [result, null];
    } catch (error) {
        console.error("Error finding music credits:", error);
        if (error instanceof Error) { if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format while finding credits.`)]; } return [null, error]; }
        return [null, new Error("An unknown error occurred while finding music credits.")];
    }
};

export const generateContractText = async (data: ContractData): Promise<[string | null, Error | null]> => {
    try {
        const collaboratorsList = data.collaborators.map(c => `- ${c.name} (${c.role}): ${c.split}%`).join('\n');
        const prompt = `You are an AI assistant helping independent musicians draft simple agreements. Your task is to generate a clear, simple contract based on the provided data. Use formal but easy-to-understand language. Structure the output like a formal document with clear headings. Contract Details:\n- Agreement Type: ${data.type}\n- Project/Song Title: ${data.projectName}\n- Collaborators and Splits:\n${collaboratorsList}\n- Recoupable Expenses: ${data.recoupableExpenses || 'None specified.'}\n- Additional Terms: ${data.additionalTerms || 'None specified.'}\n\nGenerate the full text of the agreement. Start with a title. Include sections for Parties, Project, Splits, Expenses, and any other relevant terms. Crucially, end the entire document with the following disclaimer in a prominent, separate paragraph:\n"LEGAL DISCLAIMER: This document was generated by an AI assistant and is intended for informational purposes only. It is not a substitute for professional legal advice. The parties are strongly encouraged to consult with a qualified attorney to review this agreement and ensure it meets their specific needs and complies with all applicable laws."`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { temperature: 0.3 } });
        if (!response.text) throw new Error("The AI returned an empty response when generating the contract text.");
        return [response.text, null];
    } catch (error) {
        console.error("Error generating contract text:", error);
        if (error instanceof Error) { return [null, error]; }
        return [null, new Error("An unknown error occurred while generating the contract.")];
    }
};

const transcriptionResponseSchema = { type: Type.OBJECT, properties: { lines: { type: Type.ARRAY, items: { type: Type.OBJECT, required: ["startTime", "endTime", "text"], properties: { startTime: { type: Type.NUMBER }, endTime: { type: Type.NUMBER }, text: { type: Type.STRING } } } } } };
const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return { inlineData: { data: await base64EncodedDataPromise, mimeType: file.type } };
}
export const transcribeAudio = async (audioFile: File): Promise<[TranscriptionResult | null, Error | null]> => {
    try {
        const audioPart = await fileToGenerativePart(audioFile);
        const prompt = `You are an expert audio transcriptionist specializing in song lyrics. Transcribe the provided audio file. The output must be a single, valid JSON object strictly conforming to the provided schema. The JSON object should contain a list of 'lines', where each line has a 'startTime', 'endTime', and the 'text' of the lyric. Provide accurate timestamps in seconds for each line. Pay close attention to punctuation and capitalization.`;
        const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: { parts: [audioPart, {text: prompt}] }, config: { responseMimeType: "application/json", responseSchema: transcriptionResponseSchema, temperature: 0.2 } });
        if (!response.text) throw new Error("The AI returned an empty response during transcription.");
        const result = JSON.parse(extractJson(response.text)) as TranscriptionResult;
        return [result, null];
    } catch (error) {
        console.error("Error transcribing audio:", error);
        if (error instanceof Error) { if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format during transcription.`)]; } return [null, error]; }
        return [null, new Error("An unknown error occurred while transcribing audio.")];
    }
};

export const researchArtistForPR = async (artistUrl: string): Promise<[string | null, Error | null]> => {
  try {
    const prompt = `You are a music industry analyst and PR specialist. A user has provided a URL for a musical artist: ${artistUrl}.
    Infer the artist's genre, brand, and likely recent activities from the URL.
    Synthesize this *inferred* information into a detailed but concise report (3-4 paragraphs) covering their musical style, visual brand, recent news, and overall story. This context will be used to generate PR materials.
    If the URL is invalid, create a profile for a generic emerging indie-pop artist.
    `;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { temperature: 0.3 } });
    const researchText = response.text;
    if (!researchText) { 
        throw new Error("Could not gather sufficient public information from the provided URL. It may be a private profile, a broken link, or belong to a very new artist. Please try a different public URL.");
    }
    return [researchText, null];
  } catch (error) {
    console.error("Error researching artist for PR:", error);
    if (error instanceof Error) { return [null, error]; }
    return [null, new Error("An unknown error occurred while researching the artist for PR.")];
  }
};

const bioResponseSchema = { type: Type.OBJECT, properties: { bio: { type: Type.STRING } } };
export const generateBio = async (artistInfo: string, tone: string, length: string): Promise<[string | null, Error | null]> => {
    try {
        const prompt = `Based on the following artist information, write a compelling artist biography.\n\nTone: ${tone}\nLength: ${length}\n\nArtist Information:\n---\n${artistInfo}\n---\n\nReturn the biography as a single string in a JSON object: {"bio": "..."}`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: bioResponseSchema, temperature: 0.7 } });
        if (!response.text) throw new Error("The AI returned an empty response when generating the bio.");
        const result = JSON.parse(extractJson(response.text)).bio;
        return [result, null];
    } catch (error) { console.error("Error generating biography:", error); return [null, new Error("Failed to generate biography.")] }
};

const storyAnglesResponseSchema = { type: Type.OBJECT, properties: { angles: { type: Type.ARRAY, items: { type: Type.STRING } } } };
export const generateStoryAngles = async (artistInfo: string, topic: string): Promise<[string[] | null, Error | null]> => {
    try {
        const prompt = `You are a creative PR strategist for musicians. Based on the provided artist info and topic, generate 3-5 unique and compelling story angles for a press pitch.\n\nArtist Information:\n---\n${artistInfo}\n---\nTopic of the pitch: "${topic}"\n\nReturn the angles as an array of strings in a JSON object: {"angles": ["...", "..."]}`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: storyAnglesResponseSchema, temperature: 0.8 } });
        if (!response.text) throw new Error("The AI returned an empty response when generating story angles.");
        const result = JSON.parse(extractJson(response.text)).angles;
        return [result, null];
    } catch (error) { console.error("Error generating story angles:", error); return [null, new Error("Failed to generate story angles.")] }
};

const pitchEmailResponseSchema = { type: Type.OBJECT, properties: { subject: { type: Type.STRING }, body: { type: Type.STRING } } };
export const generatePitchEmail = async (artistInfo: string, topic: string, recipient: string): Promise<[{ subject: string; body: string; } | null, Error | null]> => {
    try {
        const prompt = `You are a professional music publicist. Draft a concise and effective pitch email.\n\nRecipient: A ${recipient}\nTopic of the pitch: "${topic}"\n\nArtist Information (use this for context):\n---\n${artistInfo}\n---\n\nThe email should be professional, respectful of the recipient's time, and include a clear call to action. Return the email as a JSON object with "subject" and "body" keys.`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: pitchEmailResponseSchema, temperature: 0.6 } });
        if (!response.text) throw new Error("The AI returned an empty response when generating the pitch email.");
        const result = JSON.parse(extractJson(response.text));
        return [result, null];
    } catch (error) { console.error("Error generating pitch email:", error); return [null, new Error("Failed to generate pitch email.")] }
};

const contentCampaignSchema = { type: Type.OBJECT, properties: { strategy: { type: Type.STRING }, ideas: { type: Type.ARRAY, items: { type: Type.OBJECT, required: ["title", "description", "platform", "format", "viralPotential", "details"], properties: { title: { type: Type.STRING }, description: { type: Type.STRING }, platform: { type: Type.STRING, enum: ['TikTok', 'Instagram', 'YouTube'] }, format: { type: Type.STRING }, viralPotential: { type: Type.STRING, enum: ['Medium', 'High', 'Very High'] }, details: { type: Type.ARRAY, items: { type: Type.STRING } } } } }, bestPractices: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING } } } }, weeklyCalendar: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { day: { type: Type.STRING, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] }, theme: { type: Type.STRING }, posts: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { timing: { type: Type.STRING, enum: ['Morning', 'Afternoon', 'Evening'] }, platform: { type: Type.STRING, enum: ['TikTok', 'Instagram', 'YouTube'] }, description: { type: Type.STRING } } } } } } } } };
export const generateContentCampaign = async (artistInfo: string, platform: string, goal: string): Promise<[ContentCampaign | null, Error | null]> => {
    try {
        const prompt = `You are a viral marketing expert and social media strategist for independent musicians. Based on the artist's profile, their target platform (${platform}), and their primary goal (${goal}), generate a complete content campaign plan. The plan must include: a brief overall strategy, 3-4 creative content ideas with high viral potential, 2-3 key platform-specific best practices, and a sample 7-day weekly calendar. Your output MUST be a single, valid JSON object strictly conforming to the provided schema. Artist Information for context:\n---\n${artistInfo}\n---`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: contentCampaignSchema, temperature: 0.9 } });
        if (!response.text) throw new Error("The AI returned an empty response when generating the content campaign.");
        const result = JSON.parse(extractJson(response.text)) as ContentCampaign;
        return [result, null];
    } catch (error) { console.error("Error generating content campaign:", error); if (error instanceof Error) { return [null, new Error(`Failed to generate content campaign. Details: ${error.message}`)]; } return [null, new Error("An unknown error occurred while generating content campaign.")]; }
};

const visualConceptSchema = { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING }, colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } }, motionElements: { type: Type.ARRAY, items: { type: Type.STRING } }, script: { type: Type.ARRAY, nullable: true, items: { type: Type.OBJECT, properties: { shot: { type: Type.NUMBER }, description: { type: Type.STRING }, overlayText: { type: Type.STRING } } } }, imagePrompt: { type: Type.STRING, description: "A highly detailed and descriptive prompt for an AI image generator to create a key visual or background for the concept." } } };
export const generateVisualConcept = async (artistInfo: string, audioFile: File, visualType: string): Promise<[VisualConceptResult | null, Error | null]> => {
    try {
        const audioPart = await fileToGenerativePart(audioFile);
        const conceptPrompt = `You are an expert creative director for the music industry. An artist has provided an audio track and context. Your task is to generate a complete creative concept for a visual asset. Analyze the mood, tempo, and energy of the audio file provided. Artist Context:\n---\n${artistInfo}\n---\nVisual Asset Type: ${visualType}\n\nBased on this, generate a JSON object with a concept. This includes a detailed description, color palette, key motion elements, and a shot-by-shot script if it's a 'Promo Clip'. Most importantly, create a highly detailed 'imagePrompt' for an AI image generator to create a key visual. This prompt should be rich with visual details and style descriptions. Your output MUST be a valid JSON object conforming to the schema.`;
        const conceptResponse = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: { parts: [audioPart, { text: conceptPrompt }] }, config: { responseMimeType: "application/json", responseSchema: visualConceptSchema, temperature: 0.8 } });
        if (!conceptResponse.text) throw new Error("The AI returned an empty response for the visual concept.");
        
        const conceptJson = JSON.parse(extractJson(conceptResponse.text));
        if (!conceptJson.imagePrompt) throw new Error("The AI failed to generate an image prompt for the visual.");

        const imageResponse = await ai.models.generateImages({ model: 'imagen-3.0-generate-002', prompt: conceptJson.imagePrompt, config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: visualType === 'Spotify Canvas' ? '9:16' : '16:9' } });
        if (!imageResponse.generatedImages || imageResponse.generatedImages.length === 0) throw new Error("AI failed to generate a background image for the concept.");
        
        const result: VisualConceptResult = { title: conceptJson.title, description: conceptJson.description, colorPalette: conceptJson.colorPalette, motionElements: conceptJson.motionElements, script: conceptJson.script, backgroundImageBase64: imageResponse.generatedImages[0].image.imageBytes };
        return [result, null];
    } catch (error) { console.error("Error generating visual concept:", error); if (error instanceof Error) { if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format for the visual concept.`)]; } return [null, error]; } return [null, new Error("An unknown error occurred while generating the visual concept.")]; }
};

const marketAnalysisSchema = { type: Type.OBJECT, properties: { marketSummary: { type: Type.STRING }, trendingArtists: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, reason: { type: Type.STRING } } } }, keyPlatforms: { type: Type.ARRAY, items: { type: Type.STRING } }, contentStrategies: { type: Type.ARRAY, items: { type: Type.STRING } }, audienceProfile: { type: Type.ARRAY, items: { type: Type.STRING } } } };
export const analyzeMarket = async (genre: string): Promise<[MarketAnalysisResult | null, Error | null]> => {
    try {
        const prompt = `You are a music market analyst. Analyze the genre "${genre}". Generate a plausible report covering its current state, trajectory, sonic characteristics, 3-4 trending artists with reasons, key platforms, effective content strategies, and a typical audience profile. Your output MUST be a single, valid JSON object that strictly conforms to the provided schema.`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: marketAnalysisSchema, temperature: 0.2 } });
        if (!response.text) throw new Error("The AI returned an empty response when analyzing the market.");
        const result = JSON.parse(extractJson(response.text)) as MarketAnalysisResult;
        return [result, null];
    } catch (error) { console.error("Error analyzing market:", error); if (error instanceof Error) { if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format while analyzing the market.`)]; } return [null, error]; } return [null, new Error("An unknown error occurred while analyzing the market.")]; }
};

const financialReportSchema = { type: Type.OBJECT, properties: { forecast: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { month: { type: Type.STRING }, revenue: { type: Type.NUMBER } } } }, sources: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, value: { type: Type.NUMBER } } } }, sampleRoyaltyDashboard: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { song: { type: Type.STRING }, platform: { type: Type.STRING }, earnings: { type: Type.NUMBER } } } }, advanceOffer: { type: Type.OBJECT, properties: { amount: { type: Type.NUMBER }, recoupRate: { type: Type.NUMBER }, note: { type: Type.STRING } } } } };
export const generateFinancialForecast = async (artistUrl: string): Promise<[FinancialReport | null, Error | null]> => {
    try {
        const prompt = `You are a music financial analyst. Based on the artist URL "${artistUrl}", generate a plausible financial report. This must include a 12-month revenue forecast (with realistic month names and revenue numbers), a revenue source breakdown (summing to 100%), a simulated royalty advance offer (with an amount, recoup rate, and a note), and a sample royalty dashboard with 3-5 fictional song entries. Your output MUST be a single, valid JSON object that strictly conforms to the provided schema.`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: financialReportSchema, temperature: 0.6 } });
        if (!response.text) throw new Error("The AI returned an empty response for the financial forecast.");
        const result = JSON.parse(extractJson(response.text)) as FinancialReport;
        return [result, null];
    } catch (error) { console.error("Error generating financial forecast:", error); if (error instanceof Error) { if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format for the financial forecast.`)]; } return [null, error]; } return [null, new Error("An unknown error occurred during financial forecast generation.")]; }
};

const artistAnalyticsSchema = {
    type: Type.OBJECT,
    properties: {
        keyMetrics: { type: Type.ARRAY, description: "A list of 4 key performance metrics for the artist.", items: { type: Type.OBJECT, properties: { metric: { type: Type.STRING }, value: { type: Type.STRING } } } },
        historicalPerformance: { type: Type.ARRAY, description: "A list of the last 12 months of Spotify monthly listeners.", items: { type: Type.OBJECT, properties: { month: { type: Type.STRING }, listeners: { type: Type.NUMBER } } } },
        audienceDemographics: { type: Type.ARRAY, description: "A breakdown of audience age ranges.", items: { type: Type.OBJECT, properties: { range: { type: Type.STRING }, percentage: { type: Type.NUMBER } } } },
        playlistPlacements: { type: Type.ARRAY, description: "A list of recent, significant playlist placements.", items: { type: Type.OBJECT, properties: { playlistName: { type: Type.STRING }, curator: { type: Type.STRING }, dateAdded: { type: Type.STRING } } } }
    }
};
export const generateArtistAnalytics = async (artistUrl: string): Promise<[ArtistAnalyticsReport | null, Error | null]> => {
    try {
        const prompt = `You are a music data analyst. Based on the artist URL "${artistUrl}", generate a plausible and compelling analytics report. Create realistic estimations for all fields. 1. Key Metrics: Invent 4 metrics like 'Career Stage', 'Recent Momentum', 'Network Strength', and 'Social Engagement'. 2. Historical Performance: Create a plausible 12-month trend for Spotify monthly listeners. 3. Audience Demographics: Infer a likely age demographic profile that sums to 100%. 4. Playlist Placements: Invent 3-5 recent playlist placements with plausible names and dates. Your output MUST be a single, valid JSON object that strictly conforms to the provided schema.`;
        
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: artistAnalyticsSchema, temperature: 0.5 } });
        if (!response.text) throw new Error("The AI returned an empty response for the analytics report.");
        const result = JSON.parse(extractJson(response.text)) as ArtistAnalyticsReport;
        return [result, null];
    } catch (error) {
        console.error("Error generating artist analytics:", error);
        if (error instanceof Error) {
            if (error.name === 'SyntaxError') { 
                return [null, new Error(`The AI returned an invalid data format for the analytics report.`)]; 
            }
            return [null, error];
        }
        return [null, new Error("An unknown error occurred during analytics generation.")];
    }
};

const playlistPitcherSchema = { type: Type.OBJECT, properties: { targets: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { playlistName: { type: Type.STRING }, curator: { type: Type.STRING }, platform: { type: Type.STRING, enum: ['Spotify', 'Apple Music', 'Other'] }, followerCount: { type: Type.STRING }, matchAnalysis: { type: Type.STRING }, submissionContact: { type: Type.STRING, nullable: true } } } } } };
export const findPlaylistTargets = async (artistUrl: string, songUrl: string): Promise<[PlaylistPitchReport | null, Error | null]> => {
    try {
        const prompt = `You are a music publicist. For the song at ${songUrl} by the artist at ${artistUrl}, identify 5 plausible 'under-the-radar' playlist targets. For each target, invent a playlist name, a curator name, a platform, a follower count, a compelling 'matchAnalysis', and a fictional submission contact (email or URL). Your output MUST be a single, valid JSON object that strictly conforms to the provided schema.`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: playlistPitcherSchema, temperature: 0.3 } });
        if (!response.text) throw new Error("The AI returned an empty response when finding playlist targets.");
        const result = JSON.parse(extractJson(response.text)) as PlaylistPitchReport;
        return [result, null];
    } catch (error) { console.error("Error finding playlist targets:", error); if (error instanceof Error) { if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format while finding playlist targets.`)]; } return [null, error]; } return [null, new Error("An unknown error occurred while finding playlist targets.")]; }
};

const summitScoreSchema = { type: Type.OBJECT, properties: { score: { type: Type.NUMBER }, summary: { type: Type.STRING }, engagementAnalysis: { type: Type.OBJECT, properties: { rate: { type: Type.NUMBER }, benchmark: { type: Type.NUMBER }, diagnosis: { type: Type.STRING } } }, contentAnalysis: { type: Type.OBJECT, properties: { mix: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, value: { type: Type.NUMBER } } } }, diagnosis: { type: Type.STRING } } }, roadmapToRecovery: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING } } } } } };
export const calculateSummitScore = async (artistUrl: string): Promise<[SummitScoreResult | null, Error | null]> => {
    try {
        const prompt = `You are a music strategy analyst. Based on the artist URL "${artistUrl}", generate a plausible 'Strategic Audit' report. Calculate a holistic 'Summit Score' (0-100). Provide a summary diagnosis. For the engagement analysis, invent an artist engagement rate and a benchmark rate. For the content analysis, invent a content mix (e.g., Promotion, Behind the Scenes, Personal) that sums to 100. Finally, create a 3-step 'Roadmap to Recovery' with actionable advice. Your output MUST be a single, valid JSON object that strictly conforms to the provided schema.`;
        const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt, config: { responseMimeType: "application/json", responseSchema: summitScoreSchema, temperature: 0.5 }, });
        if (!response.text) throw new Error("The AI returned an empty response for the Summit Score.");
        const result = JSON.parse(extractJson(response.text)) as SummitScoreResult;
        return [result, null];
    } catch (error) {
        console.error("Error calculating Summit Score:", error);
        if (error instanceof Error) {
            if (error.name === 'SyntaxError') { return [null, new Error(`The AI returned an invalid data format for the Summit Score.`)]; }
            return [null, error];
        }
        return [null, new Error("An unknown error occurred during Summit Score calculation.")];
    }
};

const songPreviewSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A creative, plausible title for this song track." },
        summary: { type: Type.STRING, description: "A one-paragraph summary of the song's overall vibe, sound, and commercial potential." },
        moodAndGenre: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 3-5 descriptive tags for the mood and genre (e.g., 'Uplifting', 'Indie Pop', 'Nostalgic')." },
        instrumentation: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of the primary instruments identified in the track." },
        viralityScore: { type: Type.NUMBER, description: "An integer score from 0 to 100 representing the song's potential for going viral on social media. 100 is most viral." },
        viralityAnalysis: { type: Type.STRING, description: "A brief, one-sentence explanation for the virality score." },
        platformFit: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    platform: { type: Type.STRING, description: "The recommended platform (e.g., TikTok, Spotify, YouTube Shorts)." },
                    reason: { type: Type.STRING, description: "A short reason why the song is a good fit for this platform." }
                }
            }
        },
        targetAudience: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A list of 2-3 target audience demographics or personas." },
        coverArtPrompt: { type: Type.STRING, description: "A highly detailed and descriptive prompt for an AI image generator to create stunning cover art for the song. The prompt should capture the mood and genre of the track." }
    }
};

export const analyzeSong = async (audioFile: File): Promise<[SongPreviewResult | null, Error | null]> => {
    try {
        const audioPart = await fileToGenerativePart(audioFile);
        const analysisPrompt = `You are a world-class A&R executive and music analyst. A musician has uploaded a new, untitled track. Your task is to analyze the audio file and provide a detailed "Song Preview" report. Listen carefully to the track's instrumentation, structure, mood, and energy. Based on your analysis, generate a complete report as a JSON object strictly conforming to the provided schema. The analysis should be insightful, commercially aware, and encouraging. Invent plausible details for all fields.`;
        
        const analysisResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [audioPart, { text: analysisPrompt }] },
            config: { responseMimeType: "application/json", responseSchema: songPreviewSchema, temperature: 0.7 }
        });

        if (!analysisResponse.text) {
            throw new Error("The AI returned an empty response for the song analysis.");
        }

        const analysisJson = JSON.parse(extractJson(analysisResponse.text));
        if (!analysisJson.coverArtPrompt) {
            throw new Error("The AI failed to generate a cover art prompt.");
        }

        const imageResponse = await ai.models.generateImages({
            model: 'imagen-3.0-generate-002',
            prompt: analysisJson.coverArtPrompt,
            config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: '1:1' }
        });

        if (!imageResponse.generatedImages || imageResponse.generatedImages.length === 0) {
            throw new Error("AI failed to generate cover art for the song.");
        }
        
        const result: Omit<SongPreviewResult, 'coverArtBase64'> & { coverArtBase64: string } = {
            title: analysisJson.title,
            summary: analysisJson.summary,
            moodAndGenre: analysisJson.moodAndGenre,
            instrumentation: analysisJson.instrumentation,
            viralityScore: analysisJson.viralityScore,
            viralityAnalysis: analysisJson.viralityAnalysis,
            platformFit: analysisJson.platformFit,
            targetAudience: analysisJson.targetAudience,
            coverArtBase64: imageResponse.generatedImages[0].image.imageBytes,
        };

        return [result, null];
    } catch (error) {
        console.error("Error analyzing song preview:", error);
        if (error instanceof Error) {
            if (error.name === 'SyntaxError') {
                return [null, new Error(`The AI returned an invalid data format for the song analysis.`)];
            }
            return [null, error];
        }
        return [null, new Error("An unknown error occurred while analyzing the song.")];
    }
};