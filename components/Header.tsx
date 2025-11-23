import React from 'react';
import { useUser } from '../hooks/useUser';
import { Coins, User as UserIcon } from 'lucide-react';

type View = 'caption' | 'image' | 'profile' | 'earn';

interface HeaderProps {
  setActiveView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ setActiveView }) => {
  const { user, isLoading } = useUser();

  if (isLoading || !user) {
    return (
      <header className="h-16 bg-white/50 rounded-2xl animate-pulse"></header>
    );
  }

  return (
    <header className="flex justify-between items-center bg-white/50 p-4 rounded-2xl shadow-md border border-white">
      <h1 className="text-xl font-bold text-pink-500">InstaCaption Genie 💖</h1>
      <div className="flex items-center gap-4">
        <button onClick={() => setActiveView('profile')} className="flex items-center gap-2 bg-pink-100 text-pink-600 px-3 py-1 rounded-full font-semibold text-sm hover:bg-pink-200 transition">
          <Coins size={16} />
          <span>{user.coins.toFixed(1)}</span>
        </button>
        <button onClick={() => setActiveView('profile')} className="w-10 h-10 rounded-full bg-pink-200 border-2 border-white shadow-md overflow-hidden flex items-center justify-center">
            {user.profilePicture ? (
                <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
            ) : (
                <UserIcon className="text-pink-500" size={24} />
            )}
        </button>
      </div>
    </header>
  );
};

export default Header;