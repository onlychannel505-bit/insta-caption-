import React, { useState } from 'react';
import { auth } from '../services/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import Card from './common/Card';
import Button from './common/Button';
import Spinner from './common/Spinner';
import { Mail, Key, Sparkles } from 'lucide-react';

const GoogleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 8.94C34.311 4.764 29.492 2.5 24 2.5C11.956 2.5 2.5 11.956 2.5 24s9.456 21.5 21.5 21.5c11.438 0 20.941-9.207 21.5-20.579C45.5 22.502 44.551 21.033 43.611 20.083z"></path>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12.5 24 12.5c3.059 0 5.842 1.154 7.961 3.039l5.841-5.602C34.311 4.764 29.492 2.5 24 2.5C16.318 2.5 9.656 6.946 6.306 14.691z"></path>
        <path fill="#4CAF50" d="M24 45.5c5.445 0 10.169-2.131 13.588-5.636l-6.522-5.025C29.215 36.841 26.714 38 24 38c-5.222 0-9.562-3.414-11.239-7.938l-6.533 5.036C9.656 41.054 16.318 45.5 24 45.5z"></path>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.522 5.025C39.556 35.623 42.852 30.091 43.611 20.083z"></path>
    </svg>
);


const LoginView: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
      setIsLoading(true);
      setError(null);
      try {
          const provider = new GoogleAuthProvider();
          await signInWithPopup(auth, provider);
      } catch (err: any) {
          setError(err.message.replace('Firebase: ', ''));
      } finally {
          setIsLoading(false);
      }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-lavender-100 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-pink-500 mb-2">InstaCaption Genie 💖</h1>
          <p className="text-gray-500">Welcome! Sign in to continue.</p>
        </div>
        <Card>
          <form onSubmit={handleAuthAction} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-400" size={20} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 pr-4 py-3 bg-white border-2 border-pink-200 rounded-full focus:ring-pink-400 focus:border-pink-400 transition"
                required
              />
            </div>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-pink-400" size={20} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-10 pr-4 py-3 bg-white border-2 border-pink-200 rounded-full focus:ring-pink-400 focus:border-pink-400 transition"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Spinner /> : <>{isLogin ? 'Sign In' : 'Sign Up'}</>}
            </Button>
            {error && <p className="text-red-500 text-sm text-center pt-2">{error}</p>}
          </form>

          <div className="flex items-center gap-2 my-4">
            <div className="flex-grow h-px bg-pink-200"></div>
            <span className="text-gray-500 text-sm">OR</span>
            <div className="flex-grow h-px bg-pink-200"></div>
          </div>
          
          <Button variant="secondary" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
              <GoogleIcon />
              Sign in with Google
          </Button>

          <p className="text-center text-sm text-gray-500 mt-4">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="font-semibold text-pink-500 hover:underline ml-1"
            >
              {isLogin ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </Card>
      </div>
    </div>
  );
};

export default LoginView;
