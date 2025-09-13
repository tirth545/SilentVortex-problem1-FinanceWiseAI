"use client";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { app } from './firebase';

export const auth = getAuth(app);

export const signUp = async (email: string, password: string):Promise<any> => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const logIn = async (email: string, password: string):Promise<any> => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const logOut = ():Promise<any> => {
  return signOut(auth);
};
