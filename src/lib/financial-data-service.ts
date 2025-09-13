'use server';

import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import type { FinancialData, Asset } from '@/types';
import { mockFinancialData } from '@/data/financial-data';

const getFinancialDataDoc = async (userId: string) => {
  const userDocRef = doc(db, 'financials', userId);
  let userDoc;
  try {
    userDoc = await getDoc(userDocRef);
  } catch (e) {
     console.error("Error fetching document:", e);
     // Fallback to mock data if offline or error
     return mockFinancialData;
  }
  
  if (!userDoc.exists()) {
    // If the user has no data, create it from the mock data.
    try {
        await setDoc(userDocRef, mockFinancialData);
        return mockFinancialData as FinancialData;
    } catch (e) {
        console.error("Error setting document:", e);
        return mockFinancialData;
    }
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
