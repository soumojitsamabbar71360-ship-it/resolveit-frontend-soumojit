import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBa0kInQ2qPZOO33h4oj3uXrVQJ1yM_VaM",
  authDomain: "login-page-1b415.firebaseapp.com",
  projectId: "login-page-1b415",
  storageBucket: "login-page-1b415.appspot.com",
  messagingSenderId: "937637339300",
  appId: "1:937637339300:web:ba6b9fe8e199dd8ab68631",
};

const app = initializeApp(firebaseConfig);

export const storage = getStorage(app);

export default app;
