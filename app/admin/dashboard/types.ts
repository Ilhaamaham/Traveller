export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar: string;
  isVerified: boolean;
}

export interface Location {
  coordinates: {
    lat: number;
    lng: number;
  };
  city: string;
  country: string;
}

export interface Rating {
  average: number;
  count: number;
}

export interface Guide {
  _id: string;
  user: User | null;
  bio: string;
  experience: number;
  languages: string[];
  specializations: string[];
  hourlyRate: number;
  location: Location;
  rating: Rating;
  isActive: boolean;
  verificationStatus: "pending" | "verified" | "rejected";
  documents: any[];
  availability: any[];
  createdAt: string;
  __v: number;
}

export interface Tourist {
  _id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
}

export interface AdminContextType {
  guides: Guide[];
  tourists: Tourist[];
  loading: boolean;
  error: string | null;
  fetchAllGuides: () => Promise<void>;
  fetchAllTourists: () => Promise<void>;
  addGuide: (guide: Omit<Guide, "_id" | "createdAt" | "__v">) => void;
  updateGuide: (id: string, guide: Partial<Guide>) => void;
  deleteGuide: (id: string) => void;
  addTourist: (tourist: Omit<Tourist, "_id">) => void;
  updateTourist: (id: string, tourist: Partial<Tourist>) => void;
  deleteTourist: (id: string) => void;
}
