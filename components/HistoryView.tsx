import React, { useState } from 'react';
import { useUser } from '../hooks/useUser';
import Card from './common/Card';
import { GeneratedCaption } from '../types';
import { Copy, Trash2, Check, Download, Image as ImageIcon, MessageSquare } from 'lucide-react';

const HistoryView: React.FC = () => {
    const { user, deleteCaptionFromHistory, deleteImageFromHistory } = useUser();
    const [historyType, setHistoryType] = useState<'captions' | 'images'>('captions');
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const handleCopy = (caption: GeneratedCaption) => {
        const fullCaptionText = `${caption.caption_primary} ${caption.emojis.join(' ')}\n\n${caption.hashtags.map(h => `#${h}`).join(' ')}`;
        navigator.clipboard.writeText(fullCaptionText);
        setCopiedId(caption.id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleDownload = (imageUrl: string) => {
        const a = document.createElement('a');
        a.href = imageUrl;
        a.download = `instagenie-history-${new Date().getTime()}.png`;
        a.click();
    };

    const tabClasses = (type: 'captions' | 'images') => 
        `flex-1 py-2 px-4 text-center font-semibold rounded-full transition-colors flex items-center justify-center gap-2 ${
            historyType === type ? 'bg-pink-500 text-white' : 'bg-white text-pink-500'
        }`;

    return (
        <div>
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">Your History</h2>

            <div className="bg-white/70 p-1 rounded-full flex gap-1 shadow-md border border-white mb-6">
                <button onClick={() => setHistoryType('captions')} className={tabClasses('captions')}>
                    <MessageSquare size={18} />
                    Captions
                </button>
                <button onClick={() => setHistoryType('images')} className={tabClasses('images')}>
                    <ImageIcon size={18} />
                    Images
                </button>
            </div>

            {historyType === 'captions' && (
                <div className="space-y-4">
                    {user?.captionHistory && user.captionHistory.length > 0 ? (
                        user.captionHistory.map(caption => (
                            <Card key={caption.id} className="p-4">
                                <p className="text-gray-700">{caption.caption_primary}</p>
                                <div className="text-sm mt-2">{caption.emojis.join(' ')}</div>
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {caption.hashtags.slice(0, 4).map(tag => (
                                        <span key={tag} className="bg-purple-100 text-purple-700 text-xs font-medium px-2 py-1 rounded-full">#{tag}</span>
                                    ))}
                                    {caption.hashtags.length > 4 && <span className="text-gray-400 text-xs self-center">...</span>}
                                </div>
                                <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-pink-100">
                                    <button onClick={() => handleCopy(caption)} className="p-2 text-pink-500 hover:bg-pink-100 rounded-full transition" aria-label="Copy caption">
                                        {copiedId === caption.id ? <Check size={20} /> : <Copy size={20} />}
                                    </button>
                                    <button onClick={() => deleteCaptionFromHistory(caption.id)} className="p-2 text-red-500 hover:bg-red-100 rounded-full transition" aria-label="Delete caption">
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </Card>
                        ))
                    ) : (
                        <p className="text-center text-gray-500 mt-8">Your generated captions will appear here.</p>
                    )}
                </div>
            )}
            
            {historyType === 'images' && (
                <div>
                    {user?.imageHistory && user.imageHistory.length > 0 ? (
                         <div className="grid grid-cols-2 gap-4">
                            {user.imageHistory.map(img => (
                                <div key={img.id} className="relative group">
                                    <img src={img.processed} alt="processed result" className="rounded-xl object-cover w-full h-full shadow-lg"/>
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-xl flex items-center justify-center gap-2 transition-opacity">
                                        <button onClick={() => handleDownload(img.processed)} className="p-3 bg-white/80 text-gray-800 rounded-full hover:bg-white" aria-label="Download image">
                                            <Download size={20} />
                                        </button>
                                        <button onClick={() => deleteImageFromHistory(img.id)} className="p-3 bg-white/80 text-red-500 rounded-full hover:bg-white" aria-label="Delete image">
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-500 mt-8">Your edited images will appear here.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default HistoryView;