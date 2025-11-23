import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../hooks/useUser';
import Card from './common/Card';
import Button from './common/Button';
import { User as UserIcon, Upload, CheckCircle, Coins, LogOut } from 'lucide-react';
import HistoryView from './HistoryView';
import PaymentModal from './PaymentModal';

const coinPacks = [
    { coins: 60, price: 50, color: 'from-pink-400 to-rose-400' },
    { coins: 120, price: 100, color: 'from-purple-400 to-indigo-400' },
    { coins: 300, price: 200, color: 'from-teal-400 to-cyan-400' },
];

const ProfileView: React.FC = () => {
    const { user, updateProfile, openPaymentModal, signOutUser } = useUser();
    const [name, setName] = useState(user?.name || '');
    const [profilePic, setProfilePic] = useState<string | null>(user?.profilePicture || null);
    const [newPicPreview, setNewPicPreview] = useState<string | null>(null);
    const [isSaved, setIsSaved] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setProfilePic(user.profilePicture);
        }
    }, [user]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewPicPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if (!user) return;
        updateProfile({
            name: name,
            profilePicture: newPicPreview || profilePic
        });
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 2500);
    };

    const currentPicture = newPicPreview || profilePic;

    return (
        <div className="animate-fade-in-up space-y-8">
            <div>
                <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Your Profile</h2>
                <Card>
                    <div className="flex flex-col items-center space-y-6">
                        <div className="relative">
                            <div 
                                className="w-32 h-32 rounded-full bg-pink-100 border-4 border-white shadow-lg overflow-hidden flex items-center justify-center cursor-pointer group"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {currentPicture ? (
                                    <img src={currentPicture} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <UserIcon className="text-pink-400" size={64} />
                                )}
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Upload size={32} className="text-white" />
                                </div>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/png, image/jpeg"
                                onChange={handleFileSelect}
                            />
                        </div>

                        <div className="w-full">
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1 text-center">Your Name</label>
                            <input
                                id="name"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                className="w-full px-4 py-3 text-center bg-white border-2 border-pink-200 rounded-full focus:ring-pink-400 focus:border-pink-400 transition"
                            />
                        </div>

                        <Button onClick={handleSave} className="w-full" disabled={isSaved}>
                            {isSaved ? (
                                <>
                                    <CheckCircle size={20} />
                                    Saved!
                                </>
                            ) : (
                                'Save Changes'
                            )}
                        </Button>
                    </div>
                </Card>
            </div>

            <div>
                <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">Buy Coins</h2>
                 <Card>
                    <div className="space-y-4">
                        {coinPacks.map(pack => (
                            <button key={pack.coins} onClick={() => openPaymentModal({ coins: pack.coins, price: pack.price })} className={`w-full p-4 rounded-xl text-white font-bold text-lg flex justify-between items-center bg-gradient-to-r ${pack.color} shadow-lg hover:scale-105 transition-transform`}>
                                <div className="flex items-center gap-2">
                                    <Coins size={24} />
                                    <span>{pack.coins} Coins</span>
                                </div>
                                <span>₹{pack.price}</span>
                            </button>
                        ))}
                    </div>
                </Card>
            </div>

            <div>
                <HistoryView />
            </div>
            
            <div className="text-center">
                 <Button variant="ghost" onClick={signOutUser}>
                    <LogOut size={18} />
                    Sign Out
                </Button>
            </div>

            <PaymentModal />
        </div>
    );
};

export default ProfileView;