
import React, { useState } from 'react';
import { GeneratedCaption } from '../types';
import { Copy, Share2, Check } from 'lucide-react';
import Card from './common/Card';

interface CaptionCardProps {
  captionData: GeneratedCaption;
  onRecreate: () => void;
}

const CaptionCard: React.FC<CaptionCardProps> = ({ captionData, onRecreate }) => {
  const [copied, setCopied] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string>(captionData.caption_primary);

  const fullCaptionText = `${selectedVariant} ${captionData.emojis.join(' ')}\n\n${captionData.hashtags.map(h => `#${h}`).join(' ')}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullCaptionText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if(navigator.share) {
        navigator.share({
            title: 'Instagram Caption',
            text: fullCaptionText,
        });
    }
  };
  
  const variants = [captionData.caption_primary, ...captionData.variants];

  return (
    <Card className="mt-6 animate-fade-in-up">
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-gray-500 mb-2">Choose your favorite caption:</h3>
          <div className="flex flex-col gap-2">
            {variants.map((variant, index) => (
              <button 
                key={index} 
                onClick={() => setSelectedVariant(variant)}
                className={`p-3 rounded-lg text-left transition-all text-sm ${selectedVariant === variant ? 'bg-pink-500 text-white shadow-md' : 'bg-pink-50 hover:bg-pink-100'}`}
              >
                {variant}
              </button>
            ))}
          </div>
        </div>
        
        <div className="text-lg">
          {captionData.emojis.join(' ')}
        </div>

        <div>
           <h3 className="font-semibold text-gray-500 mb-2">Viral Hashtags:</h3>
           <div className="flex flex-wrap gap-2">
            {captionData.hashtags.map((tag) => (
              <span key={tag} className="bg-purple-100 text-purple-700 text-xs font-medium px-2.5 py-1.5 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-pink-100">
          <button onClick={handleCopy} className="flex-1 text-white bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 font-medium rounded-full text-sm px-5 py-2.5 text-center flex items-center justify-center gap-2 transition-all">
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? 'Copied!' : 'Copy Caption'}
          </button>
           <button onClick={onRecreate} className="flex-1 text-pink-600 bg-pink-100 hover:bg-pink-200 font-medium rounded-full text-sm px-5 py-2.5 text-center transition-all">Recreate</button>
           <button onClick={handleShare} className="flex-1 text-pink-600 bg-pink-100 hover:bg-pink-200 font-medium rounded-full text-sm px-5 py-2.5 text-center transition-all">Share</button>
        </div>
      </div>
    </Card>
  );
};

export default CaptionCard;
