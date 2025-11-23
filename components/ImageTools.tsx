import React, { useState, useRef } from 'react';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { useUser } from '../hooks/useUser';
import { upscaleImage, removeBackground, generateImageFromText } from '../services/geminiService';
import { COSTS } from '../constants';
import { Upload, Download, Wand2, Scissors, CheckCircle2, ImageIcon } from 'lucide-react';
import { ProcessedImage, ToolType } from '../types';
import CoinsModal from './CoinsModal';

interface ImageToolsProps {
  activeTool: ToolType | null;
  setActiveTool: (tool: ToolType | null) => void;
}

const inspirationPrompts = [
  {
    prompt: "A beautiful girl with long hair, wearing a yellow shirt, painted in a colorful abstract style, masterpiece, high detail.",
    imageUrl: "https://image.civitai.com/xG1nkqKTMzGDvpLrqFT7WA/e13636f0-3dfa-4465-3850-c88421880400/width=450/00013-3332439158.jpeg"
  },
  {
    prompt: "Portrait of a beautiful Chinese woman in traditional red dress, surrounded by blooming cherry blossoms, soft lighting, highly detailed.",
    imageUrl: "https://image.civitai.com/xG1nkqKTMzGDvpLrqFT7WA/47983e20-9118-4033-2895-779873a0e100/width=450/42225-20230501231454-293673012-beautiful%20girl,%20hanfu,%20(ancient%20china),%20flower,%20cherry%20blossoms,%20_extremely%20detailed%20beautiful%20hands%20and%20fingers_,%20highly%20detailed,%20vivid%20color,%20ul.jpeg"
  },
  {
    prompt: "Ethereal goddess with flowing hair, wearing a pastel gown made of clouds and crystals, dreamy fantasy art, soft focus.",
    imageUrl: "https://image.civitai.com/xG1nkqKTMzGDvpLrqFT7WA/e8a83a0f-c7df-4835-2313-fcd3432f8a00/width=450/41432-20230501004351-4096085352-masterpiece,%20best%20quality,%20ultra-detailed,%20illustration,%20dynamic%20angle,%20(extremely%20detailed%20eyes),%20(highest%20quality),%20(ethereal),%20(off%20shoulder),%20lon.jpeg"
  },
  {
    prompt: "A whimsical glowing mushroom house in a magical forest at night, tiny creatures, cinematic lighting, 3D render.",
    imageUrl: "https://image.civitai.com/xG1nkqKTMzGDvpLrqFT7WA/52533860-62f7-48f5-4089-a29d5b77e200/width=450/00005-950201103.jpeg"
  },
];

const ImageTools: React.FC<ImageToolsProps> = ({ activeTool, setActiveTool }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [lastUsedTool, setLastUsedTool] = useState<ToolType | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { canPerformAction, deductCoins, setModal, addImageToHistory } = useUser();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setProcessedImage(null);
      setSuccessMessage(null);
      setLastUsedTool(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcessImage = async (tool: ToolType, textPromptOverride?: string) => {
    const finalPrompt = textPromptOverride || prompt;
    if ((tool === 'upscale' || tool === 'remove-bg') && !selectedFile) {
        setError("Please select an image first.");
        return;
    }
    if (tool === 'text-to-image' && !finalPrompt.trim()) {
        setError("Please enter a prompt to generate an image.");
        return;
    }
    
    setError(null);
    setSuccessMessage(null);

    const actionResult = canPerformAction(tool);
    if (!actionResult.canProceed) {
      setModal('coins');
      return;
    }

    setIsLoading(true);
    setProcessedImage(null);

    try {
      let resultDataUrl: string;

      if (tool === 'text-to-image') {
        resultDataUrl = await generateImageFromText(finalPrompt);
      } else {
        resultDataUrl = await (tool === 'upscale' ? upscaleImage(selectedFile!) : removeBackground(selectedFile!));
      }
      
      setProcessedImage(resultDataUrl);
      setLastUsedTool(tool);
      
      const message = 
        tool === 'upscale' ? 'Image successfully upscaled!' : 
        tool === 'remove-bg' ? 'Background successfully removed!' : 
        'Image generated successfully!';
      setSuccessMessage(message);
      setTimeout(() => setSuccessMessage(null), 4000);

      deductCoins(actionResult.cost);
      
      const newImage: ProcessedImage = {
        id: new Date().toISOString(),
        original: tool === 'text-to-image' ? resultDataUrl : preview!,
        processed: resultDataUrl,
        tool,
        timestamp: new Date().toISOString(),
      };
      addImageToHistory(newImage);

    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInspirationClick = (inspirationPrompt: string) => {
    setPrompt(inspirationPrompt);
    handleProcessImage('text-to-image', inspirationPrompt);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreview(null);
    setProcessedImage(null);
    setError(null);
    setSuccessMessage(null);
    setLastUsedTool(null);
    setPrompt('');
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
    setActiveTool(null);
  };

  const getTitle = () => {
    if (activeTool === 'upscale') return 'HD Image Upscaler';
    if (activeTool === 'remove-bg') return 'Background Remover';
    if (activeTool === 'text-to-image') return 'AI Image Generator';
    return 'Magic Image Tools';
  }

  const getDescription = () => {
    if (activeTool === 'upscale') return 'Make your photos crystal clear.';
    if (activeTool === 'remove-bg') return 'Isolate subjects with one tap.';
    if (activeTool === 'text-to-image') return 'Create a unique image from a text description.';
    return 'Upscale, remove backgrounds, or generate from text.';
  }
  
  const renderFileBasedTools = () => (
    <>
      <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/png, image/jpeg"
          className="hidden"
      />
      {!preview && (
          <div 
              className="w-full h-48 border-2 border-dashed border-pink-300 rounded-2xl flex flex-col justify-center items-center text-pink-500 cursor-pointer hover:bg-pink-50 transition"
              onClick={() => fileInputRef.current?.click()}
          >
              <Upload size={40} />
              <p className="mt-2 font-semibold">Click to upload an image</p>
          </div>
      )}
      
      {preview && (
          <div className="flex flex-col items-center gap-4">
              <div className="w-full max-w-xs rounded-xl overflow-hidden shadow-lg border-4 border-white">
                  <img src={processedImage || preview} alt="Preview" className="w-full h-auto object-contain" />
              </div>
              
              {successMessage && !isLoading && (
                  <div className="flex items-center gap-2 text-green-600 bg-green-100 px-4 py-2 rounded-full text-sm font-medium animate-fade-in-up">
                      <CheckCircle2 size={18} />
                      {successMessage}
                  </div>
              )}

              {isLoading ? <Spinner/> : (
                  processedImage ? (
                  <Button onClick={() => {
                      const a = document.createElement('a');
                      a.href = processedImage;
                      a.download = `instagenie-${lastUsedTool}-${new Date().getTime()}.png`;
                      a.click();
                  }}>
                      <Download size={20}/> 
                      {lastUsedTool === 'upscale' ? 'Download HD Image' : 'Download Image'}
                  </Button>
                  ) : (
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                      {(activeTool === 'upscale' || !activeTool) && (
                        <Button className="w-full" onClick={() => handleProcessImage('upscale')}>
                            <Wand2 size={20}/> HD Upscale ({COSTS.UPSCALE} Coins)
                        </Button>
                      )}
                      {(activeTool === 'remove-bg' || !activeTool) && (
                        <Button className="w-full" variant={activeTool ? 'primary' : 'secondary'} onClick={() => handleProcessImage('remove-bg')}>
                            <Scissors size={20}/> Remove BG ({COSTS.REMOVE_BG} Coins)
                        </Button>
                      )}
                  </div>
                  )
              )}
              <Button variant="ghost" onClick={handleReset}>
                Upload another image
              </Button>
          </div>
      )}
    </>
  );

  const renderTextToImageTool = () => (
    <div className="flex flex-col items-center gap-4 w-full">
        {processedImage && (
            <div className="w-full max-w-md rounded-xl overflow-hidden shadow-lg border-4 border-white">
                <img src={processedImage} alt="Generated result" className="w-full h-auto object-contain" />
            </div>
        )}

        {successMessage && !isLoading && (
            <div className="flex items-center gap-2 text-green-600 bg-green-100 px-4 py-2 rounded-full text-sm font-medium animate-fade-in-up">
                <CheckCircle2 size={18} /> {successMessage}
            </div>
        )}

        {isLoading && <Spinner />}

        {!isLoading && (
            processedImage ? (
                <div className="flex flex-col gap-3 w-full items-center">
                    <Button onClick={() => {
                        const a = document.createElement('a');
                        a.href = processedImage;
                        a.download = `instagenie-generated-${new Date().getTime()}.png`;
                        a.click();
                    }}>
                        <Download size={20}/> Download Image
                    </Button>
                    <Button variant="ghost" onClick={handleReset}>Generate another image</Button>
                </div>
            ) : (
                <div className="w-full space-y-4">
                     <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Describe the image you want to create..."
                        className="w-full h-24 px-4 py-3 bg-white border-2 border-pink-200 rounded-2xl focus:ring-pink-400 focus:border-pink-400 transition"
                    />
                    <Button className="w-full" onClick={() => handleProcessImage('text-to-image')}>
                        <ImageIcon size={20}/> Generate Image ({COSTS.TEXT_TO_IMAGE} Coins)
                    </Button>

                    <div className="flex items-center gap-2 my-4">
                        <div className="flex-grow h-px bg-pink-200"></div>
                        <span className="text-gray-500 text-sm">or get inspired</span>
                        <div className="flex-grow h-px bg-pink-200"></div>
                    </div>
                     
                    <div className="w-full space-y-2">
                        <div className="grid grid-cols-2 gap-3">
                            {inspirationPrompts.map((item, index) => (
                                <div key={index} className="relative rounded-xl overflow-hidden cursor-pointer group shadow-md" onClick={() => handleInspirationClick(item.prompt)}>
                                    <img src={item.imageUrl} alt={`Inspiration ${index + 1}`} className="w-full h-full object-cover aspect-square transition-transform duration-300 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                                        <p className="text-white text-xs text-center font-semibold drop-shadow-md">Click to try!</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )
        )}
    </div>
  );

  return (
    <div>
        <CoinsModal />
        <Card>
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800">{getTitle()}</h2>
                <p className="text-gray-500 mt-2">{getDescription()}</p>
            </div>
            
            <div className="mt-6">
              {activeTool === 'text-to-image' ? renderTextToImageTool() : renderFileBasedTools()}
            </div>
            {error && <p className="text-red-500 text-center mt-4">{error}</p>}
        </Card>
    </div>
  );
};

export default ImageTools;