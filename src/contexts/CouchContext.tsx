import React, { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { couchOperations, userCouchesOperations } from '@/lib/firebase/couchOperations';
import type { Couch, UserCouches } from '@/types/couch';

interface CouchContextType {
  couches: Couch[];
  userCouches: UserCouches | null;
  fetchCouch: (couchId: string) => Promise<Couch | null>;
  fetchUserCouches: (userId: string) => Promise<UserCouches | null>;
  createCouch: (couchId: string, data: Omit<Couch, 'id'>, userId: string) => Promise<Couch>;
  updateCouch: (couchId: string, data: Partial<Couch>) => Promise<Couch>;
  deleteCouch: (couchId: string) => Promise<void>;
  searchCouches: (location: { lat: number; lng: number; radius?: number }) => Promise<Couch[]>;
  searchByCity: (city: string) => Promise<Couch[]>;
  loading: boolean;
  error: string | null;
}

const CouchContext = createContext<CouchContextType | undefined>(undefined);

export const useCouch = () => {
  const ctx = useContext(CouchContext);
  if (!ctx) throw new Error('useCouch must be used within CouchProvider');
  return ctx;
};

export const CouchProvider = ({ children }: { children: ReactNode }) => {
  const [couches, setCouches] = useState<Couch[]>([]);
  const [userCouches, setUserCouches] = useState<UserCouches | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ключи для localStorage
  const USER_COUCHES_CACHE_KEY = 'user_couches_cache';
  const USER_COUCHES_CACHE_TIMESTAMP_KEY = 'user_couches_cache_timestamp';
  const COUCH_CACHE_PREFIX = 'couch_cache_';
  const COUCH_CACHE_TIMESTAMP_PREFIX = 'couch_cache_timestamp_';
  const CACHE_DURATION = 5 * 60 * 1000; // 5 минут в миллисекундах

  // Функция для сохранения пользовательских мест в кеш
  const saveUserCouchesToCache = useCallback((userId: string, userCouchesData: UserCouches | null) => {
    try {
      if (userCouchesData) {
        localStorage.setItem(`${USER_COUCHES_CACHE_KEY}_${userId}`, JSON.stringify(userCouchesData));
        localStorage.setItem(`${USER_COUCHES_CACHE_TIMESTAMP_KEY}_${userId}`, Date.now().toString());
      } else {
        localStorage.removeItem(`${USER_COUCHES_CACHE_KEY}_${userId}`);
        localStorage.removeItem(`${USER_COUCHES_CACHE_TIMESTAMP_KEY}_${userId}`);
      }
    } catch (error) {
      console.warn('Failed to save user couches to cache:', error);
    }
  }, []);

  // Функция для загрузки пользовательских мест из кеша
  const loadUserCouchesFromCache = useCallback((userId: string): UserCouches | null => {
    try {
      const cachedUserCouches = localStorage.getItem(`${USER_COUCHES_CACHE_KEY}_${userId}`);
      const cachedTimestamp = localStorage.getItem(`${USER_COUCHES_CACHE_TIMESTAMP_KEY}_${userId}`);
      
      if (!cachedUserCouches || !cachedTimestamp) {
        return null;
      }

      const timestamp = parseInt(cachedTimestamp);
      const now = Date.now();
      
      // Проверяем, не устарел ли кеш
      if (now - timestamp > CACHE_DURATION) {
        localStorage.removeItem(`${USER_COUCHES_CACHE_KEY}_${userId}`);
        localStorage.removeItem(`${USER_COUCHES_CACHE_TIMESTAMP_KEY}_${userId}`);
        return null;
      }

      return JSON.parse(cachedUserCouches);
    } catch (error) {
      console.warn('Failed to load user couches from cache:', error);
      return null;
    }
  }, []);

  // Функция для сохранения места в кеш
  const saveCouchToCache = useCallback((couchId: string, couchData: Couch | null) => {
    try {
      if (couchData) {
        localStorage.setItem(`${COUCH_CACHE_PREFIX}${couchId}`, JSON.stringify(couchData));
        localStorage.setItem(`${COUCH_CACHE_TIMESTAMP_PREFIX}${couchId}`, Date.now().toString());
      } else {
        localStorage.removeItem(`${COUCH_CACHE_PREFIX}${couchId}`);
        localStorage.removeItem(`${COUCH_CACHE_TIMESTAMP_PREFIX}${couchId}`);
      }
    } catch (error) {
      console.warn('Failed to save couch to cache:', error);
    }
  }, []);

  // Функция для загрузки места из кеша
  const loadCouchFromCache = useCallback((couchId: string): Couch | null => {
    try {
      const cachedCouch = localStorage.getItem(`${COUCH_CACHE_PREFIX}${couchId}`);
      const cachedTimestamp = localStorage.getItem(`${COUCH_CACHE_TIMESTAMP_PREFIX}${couchId}`);
      
      if (!cachedCouch || !cachedTimestamp) {
        return null;
      }

      const timestamp = parseInt(cachedTimestamp);
      const now = Date.now();
      
      // Проверяем, не устарел ли кеш
      if (now - timestamp > CACHE_DURATION) {
        localStorage.removeItem(`${COUCH_CACHE_PREFIX}${couchId}`);
        localStorage.removeItem(`${COUCH_CACHE_TIMESTAMP_PREFIX}${couchId}`);
        return null;
      }

      return JSON.parse(cachedCouch);
    } catch (error) {
      console.warn('Failed to load couch from cache:', error);
      return null;
    }
  }, []);

  // Очистка кеша пользовательских мест
  const clearUserCouchesCache = useCallback((userId: string) => {
    try {
      localStorage.removeItem(`${USER_COUCHES_CACHE_KEY}_${userId}`);
      localStorage.removeItem(`${USER_COUCHES_CACHE_TIMESTAMP_KEY}_${userId}`);
    } catch (error) {
      console.warn('Failed to clear user couches cache:', error);
    }
  }, []);

  // Очистка кеша места
  const clearCouchCache = useCallback((couchId: string) => {
    try {
      localStorage.removeItem(`${COUCH_CACHE_PREFIX}${couchId}`);
      localStorage.removeItem(`${COUCH_CACHE_TIMESTAMP_PREFIX}${couchId}`);
    } catch (error) {
      console.warn('Failed to clear couch cache:', error);
    }
  }, []);

  // Получить место по id
  const fetchCouch = useCallback(async (couchId: string) => {
    setLoading(true);
    setError(null);
    try {
      // Сначала проверяем кеш
      const cachedCouch = loadCouchFromCache(couchId);
      if (cachedCouch) {
        setLoading(false);
        return cachedCouch;
      }

      const couch = await couchOperations.read(couchId);
      if (couch) {
        saveCouchToCache(couchId, couch);
      }
      setLoading(false);
      return couch;
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
      return null;
    }
  }, [loadCouchFromCache, saveCouchToCache]);

  // Получить места пользователя
  const fetchUserCouches = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      // Сначала проверяем кеш
      const cachedUserCouches = loadUserCouchesFromCache(userId);
      if (cachedUserCouches) {
        setUserCouches(cachedUserCouches);
        setLoading(false);
        return cachedUserCouches;
      }

      const userCouches = await userCouchesOperations.read(userId);
      setUserCouches(userCouches);
      if (userCouches) {
        saveUserCouchesToCache(userId, userCouches);
      }
      setLoading(false);
      return userCouches;
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
      return null;
    }
  }, [loadUserCouchesFromCache, saveUserCouchesToCache]);
  // Поиск мест по местоположению
  const searchCouches = useCallback(async (location: { lat: number; lng: number; radius?: number }) => {
    setLoading(true);
    setError(null);
    try {
      const results = await couchOperations.searchByLocation(location);
      setCouches(results);
      return results;
    } catch (e: any) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  // Поиск мест по городу
  const searchByCity = useCallback(async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const results = await couchOperations.searchByCity(city);
      setCouches(results);
      return results;
    } catch (e: any) {
      setError(e.message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  // Создать место
  const createCouch = useCallback(async (couchId: string, data: Omit<Couch, 'id'>, userId: string) => {
    setLoading(true);
    setError(null);
    try {
      // Проверяем, есть ли у пользователя уже 3 или более мест
      const currentUserCouches = await fetchUserCouches(userId);
      if (currentUserCouches && currentUserCouches.couches.length >= 3) {
        throw new Error('Вы не можете иметь более 3 мест для каучсерфинга');
      }
      
      // Создаем новое место
      const newCouch = await couchOperations.create(couchId, data);
      
      // Обновляем кеш
      saveCouchToCache(couchId, newCouch);
      
      // Добавляем место пользователю с ролью владельца
      await userCouchesOperations.addCouch(userId, couchId, 'owner');
      
      // Обновляем локальное состояние
      const updatedUserCouches = await userCouchesOperations.read(userId);
      setUserCouches(updatedUserCouches);
      
      if (updatedUserCouches) {
        saveUserCouchesToCache(userId, updatedUserCouches);
      }
      
      // Обновляем список мест
      setCouches(prev => [...prev, newCouch]);
      
      setLoading(false);
      return newCouch;
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
      throw e;
    }
  }, [fetchUserCouches, saveCouchToCache]);

  // Обновить место
  const updateCouch = useCallback(async (couchId: string, data: Partial<Couch>) => {
    setLoading(true);
    setError(null);
    try {
      const updatedCouch = await couchOperations.update(couchId, data);
      
      // Обновляем кеш
      saveCouchToCache(couchId, updatedCouch);
      
      // Обновляем список мест
      setCouches(prevCouches => 
        prevCouches.map(couch => 
          couch.id === couchId ? { ...couch, ...data, updatedAt: updatedCouch.updatedAt } : couch
        )
      );
      
      setLoading(false);
      return updatedCouch;
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
      throw e;
    }
  }, [saveCouchToCache]);

  // Удалить место
  const deleteCouch = useCallback(async (couchId: string) => {
    setLoading(true);
    setError(null);
    try {
      await couchOperations.delete(couchId);
      
      // Очищаем кеш
      clearCouchCache(couchId);
      
      // Обновляем список мест
      setCouches(prevCouches => prevCouches.filter(couch => couch.id !== couchId));
      
      // Обновляем список мест пользователя
      if (userCouches) {
        await userCouchesOperations.removeCouch(userCouches.id, couchId);
        
        // Обновляем локальное состояние
        const updatedUserCouches = await userCouchesOperations.read(userCouches.id);
        if (updatedUserCouches) {
          setUserCouches(updatedUserCouches);
          saveUserCouchesToCache(userCouches.id, updatedUserCouches);
        }
      }
      
      setLoading(false);
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
      throw e;
    }
  }, [userCouches, clearCouchCache, saveUserCouchesToCache]);

  const value = useMemo(() => ({
    couches,
    userCouches,
    fetchCouch,
    fetchUserCouches,
    createCouch,
    updateCouch,
    deleteCouch,
    searchCouches,
    searchByCity,
    loading,
    error,
  }), [
    couches,
    userCouches,
    fetchCouch,
    fetchUserCouches,
    createCouch,
    updateCouch,
    deleteCouch,
    searchCouches,
    searchByCity,
    loading,
    error,
  ]);

  return (
    <CouchContext.Provider value={value}>
      {children}
    </CouchContext.Provider>
  );
};
