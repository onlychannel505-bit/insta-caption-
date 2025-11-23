import React, { useState } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';
import CaptionCard from './CaptionCard';
import { useUser } from '../hooks/useUser';
import { generateCaption } from '../services/geminiService';
import { GeneratedCaption, ToolType } from '../types';
import { DAILY_FREE_LIMIT, COSTS, QUICK_TOPICS } from '../constants';
import { Sparkles, Wand2, Scissors, ImageIcon } from 'lucide-react';
import CoinsModal from './CoinsModal';

interface CaptionGeneratorProps {
  onNavigateToImageTool: (tool: ToolType) => void;
}

const CaptionGenerator: React.FC<CaptionGeneratorProps> = ({ onNavigateToImageTool }) => {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedCaption | null>(null);
  const { user, useFreeGeneration, canPerformAction, deductCoins, setModal, addCaptionToHistory } = useUser();

  const handleGenerate = async (selectedTopic?: string) => {
    const currentTopic = selectedTopic || topic;
    if (!currentTopic.trim()) {
      setError("Please enter a topic!");
      return;
    }
    setError(null);

    const actionResult = canPerformAction('caption');
    if (!actionResult.canProceed) {
      setModal('coins');
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const captionData = await generateCaption(currentTopic);
      const newCaption: GeneratedCaption = {
        id: new Date().toISOString(),
        timestamp: new Date().toISOString(),
        topic: currentTopic,
        ...captionData,
      };
      setResult(newCaption);
      addCaptionToHistory(newCaption);

      if (actionResult.isFree) {
        useFreeGeneration();
      } else {
        deductCoins(actionResult.cost);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecreate = () => {
    if(result) {
        handleGenerate(result.topic);
    }
  }

  const remainingFree = user ? DAILY_FREE_LIMIT - user.dailyGenerationsUsed : 0;

  return (
    <div>
        <CoinsModal />
        <Card>
            <div className="space-y-4 text-center">
            <h2 className="text-2xl font-bold text-gray-800">Create the perfect caption</h2>
            <p className="text-gray-500">Just enter a topic and let our AI do the magic!</p>
            
            <div className="pt-2">
                <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., 'My dog playing in the park'"
                className="w-full px-4 py-3 text-center bg-white border-2 border-pink-200 rounded-full focus:ring-pink-400 focus:border-pink-400 transition"
                />
            </div>
            
            <div className="flex flex-wrap justify-center gap-2">
                {QUICK_TOPICS.map(qTopic => (
                <button 
                    key={qTopic}
                    onClick={() => { setTopic(qTopic); handleGenerate(qTopic); }}
                    className="px-4 py-1.5 bg-pink-100 text-pink-700 text-sm font-medium rounded-full hover:bg-pink-200 transition"
                >
                    {qTopic}
                </button>
                ))}
            </div>

            <Button onClick={() => handleGenerate()} disabled={isLoading} className="w-full">
                {isLoading ? <Spinner /> : <><Sparkles size={20} /> Generate Caption</>}
            </Button>
            
            <p className="text-sm text-gray-500">
            {remainingFree > 0 ? `${remainingFree} free generations left today.` : `Costs ${COSTS.CAPTION} coins.`}
            </p>
            </div>
        </Card>

        {error && <p className="text-red-500 text-center mt-4">{error}</p>}
        {isLoading && !result && <div className="mt-6"><Spinner /></div>}
        {result && <CaptionCard captionData={result} onRecreate={handleRecreate} />}

        {!result && (
          <div className="mt-8 animate-fade-in-up">
            <h3 className="text-xl font-bold text-center text-gray-700 mb-4">✨ Magic Image Tools ✨</h3>
            <div className="flex flex-col gap-4">
              <div 
                onClick={() => onNavigateToImageTool('upscale')}
                className="bg-gradient-to-br from-pink-500 to-rose-500 p-6 rounded-2xl text-white text-center flex flex-col items-center justify-center gap-3 cursor-pointer group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 shadow-lg"
              >
                <Wand2 size={40} className="text-white drop-shadow-md" />
                <h4 className="font-bold text-lg">HD Image Upscaler</h4>
                <p className="text-sm text-pink-100">Make your photos crystal clear.</p>
              </div>
              
              <div 
                onClick={() => onNavigateToImageTool('remove-bg')}
                className="bg-gradient-to-br from-purple-500 to-indigo-500 p-6 rounded-2xl text-white text-center flex flex-col items-center justify-center gap-3 cursor-pointer group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 shadow-lg"
              >
                <Scissors size={40} className="text-white drop-shadow-md" />
                <h4 className="font-bold text-lg">Background Remover</h4>
                <p className="text-sm text-purple-100">Isolate subjects with one tap.</p>
              </div>

              <div 
                onClick={() => onNavigateToImageTool('text-to-image')}
                className="bg-gradient-to-br from-teal-500 to-cyan-500 p-6 rounded-2xl text-white text-center flex flex-col items-center justify-center gap-3 cursor-pointer group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 shadow-lg"
              >
                <ImageIcon size={40} className="text-white drop-shadow-md" />
                <h4 className="font-bold text-lg">AI Image Generator</h4>
                <p className="text-sm text-teal-100">Create images from text.</p>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default CaptionGenerator;