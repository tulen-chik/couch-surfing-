import { db } from './init';
import { ref, set, get, remove, update, push, query, orderByChild, equalTo } from 'firebase/database';
import type { Couch, UserCouches, CouchRole } from '@/types/couch';

// Helper function to calculate distance between two coordinates in meters using Haversine formula
function getDistance(coord1: { latitude: number; longitude: number }, coord2: { latitude: number; longitude: number }): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (coord1.latitude * Math.PI) / 180; // φ, λ in radians
  const φ2 = (coord2.latitude * Math.PI) / 180;
  const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in meters
}

// Helper function to get the database reference for a couch
export const getCouchRef = (couchId: string) => ref(db, `couches/${couchId}`);

// Helper function to get the database reference for user's couches
export const getUserCouchesRef = (userId: string) => ref(db, `userCouches/${userId}`);

export const couchOperations = {
  // Create a new couch
  create: async (couchId: string, data: Omit<Couch, 'id'>): Promise<Couch> => {
    const couchRef = getCouchRef(couchId);
    const couchData = {
      ...data,
      id: couchId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await set(couchRef, couchData);
    return couchData;
  },

  // Get a couch by ID
  read: async (couchId: string): Promise<Couch | null> => {
    const couchRef = getCouchRef(couchId);
    const snapshot = await get(couchRef);
    return snapshot.val();
  },

  // Update a couch
  update: async (couchId: string, data: Partial<Couch>): Promise<Couch> => {
    const couchRef = getCouchRef(couchId);
    const updates = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    
    await update(couchRef, updates);
    
    // Get the updated couch
    const updatedCouch = await couchOperations.read(couchId);
    if (!updatedCouch) {
      throw new Error('Failed to fetch updated couch data');
    }
    
    return updatedCouch;
  },

  // Delete a couch
  delete: async (couchId: string): Promise<void> => {
    const couchRef = getCouchRef(couchId);
    await remove(couchRef);
  },

  // Get couches by user ID
  getCouchesByUser: async (userId: string): Promise<Couch[]> => {
    const userCouchesRef = getUserCouchesRef(userId);
    const snapshot = await get(userCouchesRef);
    const userCouches = snapshot.val() as UserCouches | null;
    
    if (!userCouches || !userCouches.couches) {
      return [];
    }
    
    // Get all couches for the user
    const couchPromises = userCouches.couches.map(couch => 
      couchOperations.read(couch.id)
    );
    const couches = await Promise.all(couchPromises);
    return couches.filter((couch): couch is Couch => couch !== null);
  },

  // Search couches by location
  searchByLocation(location: { lat: number; lng: number; radius?: number }): Promise<Couch[]> {
    // This is a simplified implementation
    // In a real app, you would use a geofire query or similar
    return this.getCouchesByUser('').then(couches => 
      couches.filter(couch => {
        if (!couch.coordinates) return false;
        const distance = getDistance(
          { latitude: location.lat, longitude: location.lng },
          { latitude: couch.coordinates.lat, longitude: couch.coordinates.lng }
        );
        return distance <= (location.radius || 10000); // Default 10km radius
      })
    );
  },

  // Search couches by city (case-insensitive partial match)
  searchByCity: async (city: string): Promise<Couch[]> => {
    try {
      const couchesRef = ref(db, 'couches');
      const snapshot = await get(couchesRef);
      
      if (!snapshot.exists()) {
        return [];
      }
      
      const couches: Couch[] = [];
      snapshot.forEach((childSnapshot) => {
        const couch = childSnapshot.val();
        // Case-insensitive partial match for city
        if (couch.city && couch.city.toLowerCase().includes(city.toLowerCase())) {
          couches.push(couch);
        }
      });
      
      return couches;
    } catch (error) {
      console.error('Error searching couches by city:', error);
      throw error;
    }
  },
};

export const userCouchesOperations = {
  // Create or update user's couches
  update: async (userId: string, data: Partial<UserCouches>): Promise<UserCouches> => {
    const userCouchesRef = getUserCouchesRef(userId);
    const updates = {
      ...data,
      id: userId,
      updatedAt: new Date().toISOString(),
    };
    
    await update(userCouchesRef, updates);
    
    // Get the updated user couches
    const updatedUserCouches = await userCouchesOperations.read(userId);
    if (!updatedUserCouches) {
      throw new Error('Failed to fetch updated user couches data');
    }
    
    return updatedUserCouches;
  },

  // Get user's couches
  read: async (userId: string): Promise<UserCouches | null> => {
    const userCouchesRef = getUserCouchesRef(userId);
    const snapshot = await get(userCouchesRef);
    
    if (!snapshot.exists()) {
      // Return default structure if user has no couches yet
      return {
        id: userId,
        couches: [],
      };
    }
    
    return snapshot.val();
  },

  // Add a couch to user's couches
  addCouch: async (userId: string, couchId: string, role: CouchRole = 'member'): Promise<UserCouches> => {
    const userCouches = await userCouchesOperations.read(userId) || {
      id: userId,
      couches: [],
    };
    
    // Check if user already has this couch
    const existingIndex = userCouches.couches.findIndex(c => c.id === couchId);
    
    if (existingIndex >= 0) {
      // Update existing couch role
      userCouches.couches[existingIndex].role = role;
    } else {
      // Add new couch
      userCouches.couches.push({ id: couchId, role });
    }
    
    return userCouchesOperations.update(userId, userCouches);
  },

  // Remove a couch from user's couches
  removeCouch: async (userId: string, couchId: string): Promise<UserCouches> => {
    const userCouches = await userCouchesOperations.read(userId);
    
    if (!userCouches) {
      throw new Error('User couches not found');
    }
    
    // Filter out the couch
    userCouches.couches = userCouches.couches.filter(c => c.id !== couchId);
    
    return userCouchesOperations.update(userId, userCouches);
  },

  // Update user's role for a couch
  updateCouchRole: async (userId: string, couchId: string, role: CouchRole): Promise<UserCouches> => {
    return userCouchesOperations.addCouch(userId, couchId, role);
  },
};
