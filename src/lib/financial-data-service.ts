'use server';

import { db } from '@/lib/firebase';
import { collection, doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, deleteDoc, getDocs } from 'firebase/firestore';
import type { FinancialData, Asset, Liability, Investment, Transaction } from '@/types';
import { mockFinancialData } from '@/data/financial-data';

const getFinancialDataDoc = async (userId: string) => {
  const userDocRef = doc(db, 'financials', userId);
  const userDoc = await getDoc(userDocRef);
  if (!userDoc.exists()) {
    // If the user has no data, create it from the mock data.
    await setDoc(userDocRef, mockFinancialData);
    return mockFinancialData as FinancialData;
  }
  return userDoc.data() as FinancialData;
};

export const getFinancialData = async (userId: string): Promise<FinancialData> => {
    return await getFinancialDataDoc(userId);
};

export const addAsset = async (userId: string, asset: Omit<Asset, 'id'>) => {
    const userDocRef = doc(db, 'financials', userId);
    const newAsset = { ...asset, id: `asset-${Date.now()}` };
    await updateDoc(userDocRef, {
        assets: arrayUnion(newAsset)
    });
    return newAsset;
};

export const removeAsset = async (userId: string, assetId: string) => {
    const userDocRef = doc(db, 'financials', userId);
    const userData = await getFinancialDataDoc(userId);
    const assetToRemove = userData.assets.find(a => a.id === assetId);
    if (assetToRemove) {
        await updateDoc(userDocRef, {
            assets: arrayRemove(assetToRemove)
        });
    }
};
