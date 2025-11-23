
import React, { useState } from 'react';
// Fix: `useUser` is a custom hook and should be imported from `'./hooks/useUser'` instead of `'./contexts/UserContext'`.
import { UserProvider } from './contexts/UserContext';
import { useUser } from './hooks/useUser';
import Header from './components/Header';
import CaptionGenerator from './components/CaptionGenerator';
import ImageTools from './components/ImageTools';
import { Sparkles, Image, User as UserIcon, Gift, LoaderCircle } from 'lucide-react';
import ProfileView from './components/ProfileView';
import EarnCoinsView from './components/EarnCoinsView';
import { ToolType } from './types';
import LoginView from './components/LoginView';

type View = 'caption' | 'image' | 'profile' | 'earn';

const MainApp: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('caption');
  const [activeTool, setActiveTool] = useState<ToolType | null>(null);

  const handleNavigateToImageTool = (tool: ToolType) => {
    setActiveView('image');
    setActiveTool(tool);
  };

  const handleViewChange = (view: View) => {
    setActiveView(view);
    setActiveTool(null);
  };

  const navItemClasses = (view: View) => 
    `flex flex-col items-center gap-1 px-4 py-2 rounded-full transition-all duration-300 ${
      activeView === view 
        ? 'bg-pink-400 text-white shadow-md' 
        : 'text-pink-400 hover:bg-pink-100'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-lavender-100 text-gray-800">
      <div className="container mx-auto max-w-lg p-4 pb-24">
        <Header setActiveView={handleViewChange} />
        <main className="mt-6">
          {activeView === 'caption' && <CaptionGenerator onNavigateToImageTool={handleNavigateToImageTool} />}
          {activeView === 'image' && <ImageTools activeTool={activeTool} setActiveTool={setActiveTool} />}
          {activeView === 'profile' && <ProfileView />}
          {activeView === 'earn' && <EarnCoinsView />}
        </main>
      </div>
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm shadow-t-lg border-t border-gray-200">
        <div className="max-w-lg mx-auto flex justify-around p-2">
          <button onClick={() => handleViewChange('caption')} className={navItemClasses('caption')}>
            <Sparkles size={24} />
            <span className="text-xs font-medium">Captions</span>
          </button>
          <button onClick={() => handleViewChange('image')} className={navItemClasses('image')}>
            <Image size={24} />
            <span className="text-xs font-medium">Image Tools</span>
          </button>
          <button onClick={() => handleViewChange('earn')} className={navItemClasses('earn')}>
            <Gift size={24} />
            <span className="text-xs font-medium">Earn</span>
          </button>
           <button onClick={() => handleViewChange('profile')} className={navItemClasses('profile')}>
            <UserIcon size={24} />
            <span className="text-xs font-medium">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

const AppContent: React.FC = () => {
  const { user, isLoading } = useUser();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-pink-50 text-pink-500">
        <LoaderCircle size={48} className="animate-spin mb-4" />
        <h1 className="text-2xl font-bold">InstaCaption Genie 💖</h1>
        <p>Loading your creative space...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginView />;
  }

  return <MainApp />;
};

const App: React.FC = () => {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
};

export default App;