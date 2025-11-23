import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, ModalType, GeneratedCaption, ProcessedImage, CoinPack, ActionType, CanPerformActionResult } from '../types';
import { DAILY_FREE_LIMIT, DAILY_AD_LIMIT, COINS_PER_AD, AD_COOLDOWN_HOURS, COSTS } from '../constants';
import { auth, db } from '../services/firebase';
import { onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  modal: ModalType;
  setModal: (modal: ModalType) => void;
  selectedCoinPack: CoinPack | null;
  openPaymentModal: (pack: CoinPack) => void;
  canPerformAction: (action: ActionType) => CanPerformActionResult;
  deductCoins: (amount: number) => Promise<void>;
  addCoins: (amount: number) => Promise<void>;
  useFreeGeneration: () => Promise<void>;
  watchAd: (adIndex: number) => Promise<void>;
  addCaptionToHistory: (caption: GeneratedCaption) => Promise<void>;
  addImageToHistory: (image: ProcessedImage) => Promise<void>;
  deleteCaptionFromHistory: (id: string) => Promise<void>;
  deleteImageFromHistory: (id: string) => Promise<void>;
  updateProfile: (details: { name: string; profilePicture: string | null; }) => Promise<void>;
  signOutUser: () => Promise<void>;
}

export const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [modal, setModal] = useState<ModalType>(null);
  const [selectedCoinPack, setSelectedCoinPack] = useState<CoinPack | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const docSnap = await getDoc(userDocRef);
        const today = new Date().toISOString().split('T')[0];

        if (docSnap.exists()) {
          let userData = docSnap.data() as User;
          if (userData.lastLoginDate !== today) {
            userData.lastLoginDate = today;
            userData.dailyGenerationsUsed = 0;
            await updateDoc(userDocRef, {
              lastLoginDate: today,
              dailyGenerationsUsed: 0,
            });
          }
          setUser(userData);
        } else {
          // New user, create a document for them
          const newUser: User = {
            uid: firebaseUser.uid,
            coins: 10,
            dailyGenerationsUsed: 0,
            adCooldowns: Array(DAILY_AD_LIMIT).fill(null),
            lastLoginDate: today,
            captionHistory: [],
            imageHistory: [],
            name: firebaseUser.displayName || 'InstaGenie User',
            profilePicture: firebaseUser.photoURL || null,
          };
          await setDoc(userDocRef, newUser);
          setUser(newUser);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateUserInDb = async (updatedFields: Partial<User>) => {
    if (!auth.currentUser) return;
    const userDocRef = doc(db, 'users', auth.currentUser.uid);
    await updateDoc(userDocRef, updatedFields);
  };

  const openPaymentModal = (pack: CoinPack) => {
    setSelectedCoinPack(pack);
    setModal('payment');
  };

  const canPerformAction = useCallback((action: ActionType): CanPerformActionResult => {
    if (!user) return { canProceed: false, cost: 0, isFree: false };
    
    let cost: number;
    switch (action) {
      case 'caption': cost = COSTS.CAPTION; break;
      case 'upscale': cost = COSTS.UPSCALE; break;
      case 'remove-bg': cost = COSTS.REMOVE_BG; break;
      case 'text-to-image': cost = COSTS.TEXT_TO_IMAGE; break;
      default: cost = 999; 
    }
    
    const isFree = action === 'caption' && user.dailyGenerationsUsed < DAILY_FREE_LIMIT;

    if (isFree) {
        return { canProceed: true, cost: 0, isFree: true };
    }
    if (user.coins >= cost) {
        return { canProceed: true, cost, isFree: false };
    }
    return { canProceed: false, cost, isFree: false };
  }, [user]);

  const deductCoins = async (amount: number) => {
    if (!user) return;
    const newCoins = Math.max(0, user.coins - amount);
    await updateUserInDb({ coins: newCoins });
    setUser(prev => prev ? { ...prev, coins: newCoins } : null);
  };
  
  const addCoins = async (amount: number) => {
    if (!user) return;
    const newCoins = user.coins + amount;
    await updateUserInDb({ coins: newCoins });
    setUser(prev => prev ? { ...prev, coins: newCoins } : null);
  };

  const useFreeGeneration = async () => {
    if (!user) return;
    const newCount = user.dailyGenerationsUsed + 1;
    await updateUserInDb({ dailyGenerationsUsed: newCount });
    setUser(prev => prev ? { ...prev, dailyGenerationsUsed: newCount } : null);
  };

  const watchAd = async (adIndex: number) => {
    if (!user) return;
    const now = Date.now();
    const currentCooldown = user.adCooldowns[adIndex];
    if (currentCooldown && currentCooldown > now) return;

    const newCooldowns = [...user.adCooldowns];
    newCooldowns[adIndex] = now + AD_COOLDOWN_HOURS * 60 * 60 * 1000;
    const newCoins = user.coins + COINS_PER_AD;

    await updateUserInDb({ coins: newCoins, adCooldowns: newCooldowns });
    setUser(prev => prev ? { ...prev, coins: newCoins, adCooldowns: newCooldowns } : null);
  };

  const addCaptionToHistory = async (caption: GeneratedCaption) => {
    if (!user) return;
    const newHistory = [caption, ...user.captionHistory].slice(0, 20);
    await updateUserInDb({ captionHistory: newHistory });
    setUser(prev => prev ? { ...prev, captionHistory: newHistory } : null);
  };

  const addImageToHistory = async (image: ProcessedImage) => {
    if (!user) return;
    const newHistory = [image, ...user.imageHistory].slice(0, 10);
    await updateUserInDb({ imageHistory: newHistory });
    setUser(prev => prev ? { ...prev, imageHistory: newHistory } : null);
  };

  const deleteCaptionFromHistory = async (id: string) => {
    if (!user) return;
    const newHistory = user.captionHistory.filter(c => c.id !== id);
    await updateUserInDb({ captionHistory: newHistory });
    setUser(prev => prev ? { ...prev, captionHistory: newHistory } : null);
  };

  const deleteImageFromHistory = async (id: string) => {
    if (!user) return;
    const newHistory = user.imageHistory.filter(i => i.id !== id);
    await updateUserInDb({ imageHistory: newHistory });
    setUser(prev => prev ? { ...prev, imageHistory: newHistory } : null);
  };
  
  const updateProfile = async (details: { name: string; profilePicture: string | null; }) => {
    if (!user) return;
    await updateUserInDb(details);
    setUser(prev => prev ? { ...prev, ...details } : null);
  };

  const signOutUser = async () => {
    await signOut(auth);
  };

  return (
    <UserContext.Provider value={{ user, isLoading, modal, setModal, selectedCoinPack, openPaymentModal, canPerformAction, deductCoins, addCoins, useFreeGeneration, watchAd, addCaptionToHistory, addImageToHistory, deleteCaptionFromHistory, deleteImageFromHistory, updateProfile, signOutUser }}>
      {children}
    </UserContext.Provider>
  );
};