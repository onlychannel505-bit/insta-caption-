import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Securely connect to the Firebase project
const firebaseConfig = {
  apiKey: "AIzaSyDOF2QPxElCH5DRyXLvlxnTuDNs2_d5Ku8",
  authDomain: "instacaptiongenie-968bd.firebaseapp.com",
  projectId: "instacaptiongenie-968bd",
  storageBucket: "instacaptiongenie-968bd.appspot.com",
  messagingSenderId: "731355564404",
  appId: "1:731355564404:web:8650a046651d1ac355c421",
  measurementId: "G-0WFKCGXX3B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the necessary services for the app (Firestore Database and Authentication)
export const db = getFirestore(app);
export const auth = getAuth(app);