// Firebase is OPTIONAL. Fill .env (see .env.example) to prepare live mode.
// Demo mode (localStorage, src/services/store.jsx) is used by default and is labelled in the UI.
import {initializeApp} from 'firebase/app';
const cfg={apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,storageBucket:import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,messagingSenderId:import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID};
export const firebaseEnabled=!!cfg.apiKey;
export const app=firebaseEnabled?initializeApp(cfg):null;
