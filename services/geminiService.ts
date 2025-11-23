import { GoogleGenAI, Type } from "@google/genai";
import { GeneratedCaption } from "../types";

// Per guidelines, initialize directly and assume API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const captionSchema = {
    type: Type.OBJECT,
    properties: {
        caption_primary: { type: Type.STRING, description: 'The main, primary caption.' },
        variants: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Three alternative captions.'
        },
        emojis: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'An array of 2-6 relevant emojis.'
        },
        hashtags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'An array of 8-12 viral and relevant hashtags, without the # symbol.'
        }
    },
    required: ['caption_primary', 'variants', 'emojis', 'hashtags']
};


export const generateCaption = async (topic: string): Promise<Omit<GeneratedCaption, 'id' | 'timestamp' | 'topic'>> => {
    try {
        const systemInstruction = `You are InstaCaptionBuddy — a friendly Hindi/English Instagram caption writer. Always create short, cute, positive captions (<35 words) with emojis and 8–12 viral hashtags. Provide 1 main caption + 3 variants. The tone should be aesthetic, trendy, girly, and fun.`;

        const userPrompt = `Topic: ${topic}\nLanguage: Hinglish\nGenerate JSON with keys: caption_primary, variants, emojis[], hashtags[].`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: userPrompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: captionSchema,
            },
        });

        const jsonText = response.text?.trim();
        if (!jsonText) {
            throw new Error("Received an empty response from the AI.");
        }
        const parsed = JSON.parse(jsonText);
        
        // Ensure hashtags don't have the '#' symbol from the model
        parsed.hashtags = parsed.hashtags.map((tag: string) => tag.replace(/^#/, ''));

        return parsed;

    } catch (error) {
        console.error("Error generating caption:", error);
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        throw new Error(`Failed to generate caption: ${message}`);
    }
};

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
};

export const upscaleImage = async (imageFile: File): Promise<string> => {
    try {
        const imagePart = await fileToGenerativePart(imageFile);
        
        const prompt = `Act as a professional photo editing AI. Your single task is to upscale the provided image to a high-definition (HD) version. Follow these instructions precisely:

- Enhance sharpness, details, and clarity to create a high-quality image.
- You MUST NOT alter, add, or remove any elements from the original image's content or subject.
- The output MUST be only the final, upscaled image. Do not include any text, descriptions, or explanations.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: {
                parts: [
                    imagePart,
                    { text: prompt }
                ],
            },
        });

        const imageResultPart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imageResultPart?.inlineData) {
            return `data:${imageResultPart.inlineData.mimeType};base64,${imageResultPart.inlineData.data}`;
        }
        
        const textResponse = response.text;
        if (textResponse && textResponse.trim()) {
            throw new Error(`Model returned a text response: "${textResponse}"`);
        }

        throw new Error("The model did not return an image. Please try a different one.");

    } catch (error) {
        console.error("Error upscaling image:", error);
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        throw new Error(`Upscaling failed: ${message}`);
    }
};

export const removeBackground = async (imageFile: File): Promise<string> => {
    try {
        const imagePart = await fileToGenerativePart(imageFile);

        const prompt = `Act as a professional photo editing AI. Your single task is to perfectly remove the background from the provided image. Follow these instructions precisely:

- The main subject must be cleanly and accurately isolated.
- The background must be fully transparent.
- The output format must be a PNG that supports transparency.
- The output MUST be only the final image. Do not include any text, descriptions, or explanations.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: {
                parts: [
                    imagePart,
                    { text: prompt }
                ],
            },
        });

        const imageResultPart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imageResultPart?.inlineData) {
            return `data:${imageResultPart.inlineData.mimeType};base64,${imageResultPart.inlineData.data}`;
        }

        const textResponse = response.text;
        if (textResponse && textResponse.trim()) {
            throw new Error(`Model returned a text response: "${textResponse}"`);
        }

        throw new Error("The model did not return an image. Please try a different one.");

    } catch (error) {
        console.error("Error removing background:", error);
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        throw new Error(`Background removal failed: ${message}`);
    }
};

export const generateImageFromText = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: prompt,
        });

        const imageResultPart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imageResultPart?.inlineData) {
            return `data:${imageResultPart.inlineData.mimeType};base64,${imageResultPart.inlineData.data}`;
        }

        const textResponse = response.text;
        if (textResponse && textResponse.trim()) {
            throw new Error(`Model returned a text response: "${textResponse}"`);
        }

        throw new Error("The model did not return an image. Please try a different prompt.");

    } catch (error) {
        console.error("Error generating image from text:", error);
        const message = error instanceof Error ? error.message : "An unknown error occurred.";
        throw new Error(`Image generation failed: ${message}`);
    }
};