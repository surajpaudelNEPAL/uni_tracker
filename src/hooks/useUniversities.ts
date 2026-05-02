import { useState, useEffect } from 'react';
import type { University } from '../types/university';
import { StorageService } from '../services/storage.service';
import { sortUniversities } from '../utils/university.utils';
import { auth } from '../services/firebase.config';

export function useUniversities() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUniversities = async () => {
    try {
      setLoading(true);
      const data = await StorageService.getAll();
      setUniversities(sortUniversities(data));
      setError(null);
    } catch (err) {
      setError('Failed to load universities');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addUniversity = async (university: University) => {
    try {
      await StorageService.save(university);
      await loadUniversities();
    } catch (err) {
      setError('Failed to add university');
      throw err;
    }
  };

  const updateUniversity = async (university: University) => {
    try {
      await StorageService.update(university);
      await loadUniversities();
    } catch (err) {
      setError('Failed to update university');
      throw err;
    }
  };

  const deleteUniversity = async (id: number) => {
    try {
      await StorageService.deleteById(id);
      await loadUniversities();
    } catch (err) {
      setError('Failed to delete university');
      throw err;
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setLoading(true);
        try {
          await StorageService.syncLocalToCloud();
        } catch (err) {
          console.error("Error syncing local data:", err);
        }
        loadUniversities();
      } else {
        setUniversities([]);
      }
    });
    return () => unsubscribe();
  }, []);

  return {
    universities,
    loading,
    error,
    addUniversity,
    updateUniversity,
    deleteUniversity,
    refresh: loadUniversities,
    importData: async (data: University[]) => {
      try {
        await StorageService.saveAll(data);
        await loadUniversities();
      } catch (err) {
        setError('Failed to import data');
        throw err;
      }
    },
  };
}
