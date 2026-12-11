import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDXv3XFptbCja0bMYKHC1yxyefDusJDOMQ',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'aws-scd-ahm-2026.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'aws-scd-ahm-2026',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'aws-scd-ahm-2026.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '25949630243',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:25949630243:web:416d5d1588b5ebb11d6696',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
