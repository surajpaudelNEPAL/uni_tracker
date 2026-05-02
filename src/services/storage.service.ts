import type { University } from '../types/university';
import { db, auth } from './firebase.config';
import { collection, doc, getDocs, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';

const STORAGE_KEY = 'universities_v2';

const isExtension = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

export class StorageService {
  static async getAll(): Promise<University[]> {
    const user = auth.currentUser;
    if (user) {
      const q = collection(db, `users/${user.uid}/universities`);
      const querySnapshot = await getDocs(q);
      const data: University[] = [];
      querySnapshot.forEach((docSnap) => {
        data.push(docSnap.data() as University);
      });
      return data;
    }

    if (isExtension) {
      return new Promise((resolve) => {
        chrome.storage.local.get([STORAGE_KEY], (result) => {
          resolve(result[STORAGE_KEY] || []);
        });
      });
    } else {
      const data = localStorage.getItem(STORAGE_KEY);
      return Promise.resolve(data ? JSON.parse(data) : []);
    }
  }

  static async save(university: University): Promise<void> {
    const user = auth.currentUser;
    if (user) {
      const docRef = doc(db, `users/${user.uid}/universities`, university.id.toString());
      await setDoc(docRef, university);
      return;
    }

    const currentList = await this.getAll();
    currentList.push(university);
    if (isExtension) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEY]: currentList }, () => resolve());
      });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentList));
      return Promise.resolve();
    }
  }

  static async update(university: University): Promise<void> {
    const user = auth.currentUser;
    if (user) {
      const docRef = doc(db, `users/${user.uid}/universities`, university.id.toString());
      await setDoc(docRef, university, { merge: true });
      return;
    }

    let currentList = await this.getAll();
    const index = currentList.findIndex((u) => u.id === university.id);
    if (index !== -1) {
      currentList[index] = university;
      if (isExtension) {
        return new Promise((resolve) => {
          chrome.storage.local.set({ [STORAGE_KEY]: currentList }, () => resolve());
        });
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentList));
        return Promise.resolve();
      }
    }
    return Promise.resolve();
  }

  static async deleteById(id: number): Promise<void> {
    const user = auth.currentUser;
    if (user) {
      const docRef = doc(db, `users/${user.uid}/universities`, id.toString());
      await deleteDoc(docRef);
      return;
    }

    let currentList = await this.getAll();
    currentList = currentList.filter((u) => u.id !== id);
    if (isExtension) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEY]: currentList }, () => resolve());
      });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentList));
      return Promise.resolve();
    }
  }

  static async saveAll(universities: University[]): Promise<void> {
    const user = auth.currentUser;
    if (user) {
      const batch = writeBatch(db);
      universities.forEach((uni) => {
        const docRef = doc(db, `users/${user.uid}/universities`, uni.id.toString());
        batch.set(docRef, uni);
      });
      await batch.commit();
      return;
    }

    if (isExtension) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [STORAGE_KEY]: universities }, () => resolve());
      });
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(universities));
      return Promise.resolve();
    }
  }

  static async syncLocalToCloud(): Promise<void> {
    const user = auth.currentUser;
    if (!user) return;

    // Read local data
    let localData: University[] = [];
    if (isExtension) {
      localData = await new Promise((resolve) => {
        chrome.storage.local.get([STORAGE_KEY], (result) => {
          resolve(result[STORAGE_KEY] || []);
        });
      });
    } else {
      const data = localStorage.getItem(STORAGE_KEY);
      localData = data ? JSON.parse(data) : [];
    }

    if (localData.length === 0) return;

    // Fetch current cloud data to prevent duplicates
    const cloudData = await this.getAll();
    const cloudIds = new Set(cloudData.map((u) => u.id));

    const dataToSync = localData.filter((u) => !cloudIds.has(u.id));

    if (dataToSync.length > 0) {
      const batch = writeBatch(db);
      dataToSync.forEach((uni) => {
        const docRef = doc(db, `users/${user.uid}/universities`, uni.id.toString());
        batch.set(docRef, uni);
      });
      await batch.commit();
    }
    
    // Clear local storage after successful sync
    if (isExtension) {
      chrome.storage.local.remove([STORAGE_KEY]);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }
}
