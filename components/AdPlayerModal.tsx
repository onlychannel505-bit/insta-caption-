import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface AdPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReward: () => void;
}

const AdPlayerModal: React.FC<AdPlayerModalProps> = ({ isOpen, onClose, onReward }) => {
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    if (isOpen) {
      setCountdown(10); // Reset countdown when modal opens
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    onReward();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-4">
      <div className="text-white text-lg mb-4">Your reward will be ready in...</div>
      <div className="text-white text-6xl font-bold mb-8">{countdown}</div>
      
      <div className="w-full max-w-md bg-gray-700 rounded-full h-2.5 overflow-hidden">
        <div 
            className="bg-pink-500 h-2.5 rounded-full transition-all duration-1000 ease-linear" 
            style={{ width: `${(10 - countdown) * 10}%` }}
        ></div>
      </div>
      
      {countdown === 0 && (
        <button 
          onClick={handleClose} 
          className="absolute top-4 right-4 bg-white/20 text-white rounded-full p-2 hover:bg-white/30 transition animate-fade-in"
        >
          <X size={24} />
        </button>
      )}
    </div>
  );
};

export default AdPlayerModal;
