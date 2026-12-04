import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBkJpt_ul6AuBS5l2P_7-bjonlP7UDiUiI",
  authDomain: "aquaclean-27898.firebaseapp.com",
  databaseURL: "https://aquaclean-27898-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "aquaclean-27898",
  storageBucket: "aquaclean-27898.firebasestorage.app",
  messagingSenderId: "303871733033",
  appId: "1:303871733033:web:3452b5280792d7a5d55b38"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);