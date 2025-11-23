import React, { useState, useEffect } from 'react';
import { useUser } from '../hooks/useUser';
import Card from './common/Card';
import Button from './common/Button';
import { COINS_PER_AD } from '../constants';
import { Film, Coins, Clock } from 'lucide-react';
import AdPlayerModal from './AdPlayerModal';

const formatTime = (ms: number) => {
    if (ms <= 0) return '00:00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const AdTimer: React.FC<{ cooldownEnd: number }> = ({ cooldownEnd }) => {
    const [remainingTime, setRemainingTime] = useState(cooldownEnd - Date.now());

    useEffect(() => {
        const interval = setInterval(() => {
            const newRemaining = cooldownEnd - Date.now();
            if (newRemaining <= 0) {
                setRemainingTime(0);
                clearInterval(interval);
            } else {
                setRemainingTime(newRemaining);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [cooldownEnd]);

    return <>{formatTime(remainingTime)}</>;
};


const EarnCoinsView: React.FC = () => {
    const { user, watchAd } = useUser();
    const [adIndexToWatch, setAdIndexToWatch] = useState<number | null>(null);
    const [isAdModalOpen, setIsAdModalOpen] = useState(false);

    if (!user) {
        return null;
    }

    const handleWatchAdClick = (index: number) => {
        setAdIndexToWatch(index);
        setIsAdModalOpen(true);
    };

    const handleAdReward = () => {
        if (adIndexToWatch !== null) {
            watchAd(adIndexToWatch);
        }
    };
    
    const handleAdClose = () => {
        setIsAdModalOpen(false);
        setAdIndexToWatch(null);
    };
    
    const now = Date.now();
    const availableAds = user.adCooldowns.filter(cd => cd === null || cd <= now).length;

    return (
        <div className="animate-fade-in-up">
            <h2 className="text-3xl font-bold text-center text-gray-800 mb-2">Earn Free Coins! 🎁</h2>
            <p className="text-center text-gray-500 mb-6">Watch short ads to earn coins and keep creating.</p>
            
            <Card className="mb-6">
                <div className="text-center">
                    <p className="text-lg font-semibold text-gray-700">
                        <span className="text-pink-500 font-bold">{availableAds}</span> ads available now.
                    </p>
                    <p className="text-sm text-gray-500">Each ad has a 9-hour cooldown.</p>
                </div>
            </Card>

            <div className="space-y-3">
                {user.adCooldowns.map((cooldownEnd, index) => {
                    const isCoolingDown = cooldownEnd !== null && cooldownEnd > now;
                    
                    return (
                         <Card key={index} className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${isCoolingDown ? 'bg-gray-100' : 'bg-pink-100'}`}>
                                    {isCoolingDown ? <Clock className="text-gray-500" size={24} /> : <Film className="text-pink-500" size={24} />}
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-800">Ad Task #{index + 1}</p>
                                    <p className="text-sm text-gray-500">Reward: {COINS_PER_AD} Coins</p>
                                </div>
                            </div>
                            
                            <Button
                                variant={isCoolingDown ? 'secondary' : 'primary'}
                                disabled={isCoolingDown}
                                onClick={() => handleWatchAdClick(index)}
                                className="w-40"
                            >
                                {isCoolingDown ? (
                                    <AdTimer cooldownEnd={cooldownEnd!} />
                                ) : (
                                    <>
                                       Watch Ad <Coins size={16}/>
                                    </>
                                )}
                            </Button>
                        </Card>
                    )
                })}
            </div>

            <AdPlayerModal 
                isOpen={isAdModalOpen}
                onClose={handleAdClose}
                onReward={handleAdReward}
            />
        </div>
    );
};

export default EarnCoinsView;
