export type CouchRole = 'owner' | 'admin' | 'member';

export interface UserCouch {
  id: string;
  role: CouchRole;
}

export interface UserCouches {
  id: string; // User ID
  couches: UserCouch[];
}

export interface Couch {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone?: string;
  description?: string;
  maxGuests?: number;
  availableFrom?: string;
  availableTo?: string;
  amenities?: string[];
  houseRules?: string[];
  photos?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}
