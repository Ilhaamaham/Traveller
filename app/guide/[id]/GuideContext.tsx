"use client";
import { useParams } from "next/navigation";
import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";

// Types
interface Ride {
  id: string;
  location: string;
  customer: string;
  payment: string;
  people: number;
  pickupLocation: string;
  pickupTime: string;
  image: string;
}

interface Request {
  id: string;
  payment: string;
  name: string;
  package: string;
  count: number;
}

interface Dispute {
  id: string;
  customer: string;
  message: string;
  avatar: string;
}

interface Booking {
  _id: string;
  tourist: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    profileImage?: string;
  };
  guide: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  selectedTour: {
    id: number;
    title: string;
    image?: string;
    basePrice: number;
    rating?: number;
    minDays?: number;
    maxDays?: number;
    description?: string;
    duration?: string;
    price?: string;
    pricePerDay?: string;
  };
  selectedPackage: {
    id: number;
    name: string;
    pricePerDay?: string;
    features: string[];
    price?: string;
  };
  startDate: string;
  endDate: string;
  accommodation: string;
  mealPreference: string;
  pickupDuration: string;
  pickupDetails: {
    fullName: string;
    phoneNumber: string;
    email: string;
    country: string;
    city: string;
    address: string;
    landmark?: string;
    motherLanguage: string;
    preferredLanguage: string;
    specialInstructions?: string;
  };
  meetingPoint?: {
    address?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  totalAmount: number;
  status: "pending" | "confirmed" | "cancelled" | "completed" | "in-progress";
  paymentStatus: "pending" | "paid" | "refunded" | "partially-paid";
  paymentId?: string;
  groupSize: number;
  specialRequests?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

interface BookingsPagination {
  currentPage: number;
  totalPages: number;
  totalBookings: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
}

interface AppState {
  rides: Ride[];
  requests: Request[];
  disputes: Dispute[];
  bookings: Booking[];
  bookingsPagination: BookingsPagination | null;
  bookingsLoading: boolean;
  bookingsError: string | null;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  acceptRequest: (id: string) => void;
  declineRequest: (id: string) => void;
  setSideBarvalue: (value: string) => void;
  siderBarValue?: string;
  guide: any;
  fetchBookings: (filters?: BookingFilters) => Promise<void>;
  refreshBookings: () => Promise<void>;
}

interface BookingFilters {
  status?: string;
  paymentStatus?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

const sampleRides: Ride[] = [
  {
    id: "1",
    location: "Nine Arch Bridge",
    customer: "Sam Anderson",
    payment: "$60",
    people: 3,
    pickupLocation: "Kandy Lodge",
    pickupTime: "3:00pm",
    image:
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop",
  },
  {
    id: "2",
    location: "Nuwara Eliya",
    customer: "Sam Anderson",
    payment: "$65",
    people: 3,
    pickupLocation: "Kandy Lodge",
    pickupTime: "8:00am",
    image:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=200&fit=crop",
  },
];

const sampleRequests: Request[] = [
  { id: "1", payment: "800$", name: "Kusal", package: "Silver", count: 4 },
  { id: "2", payment: "800$", name: "Kusal", package: "Silver", count: 4 },
  { id: "3", payment: "800$", name: "Kusal", package: "Silver", count: 4 },
  { id: "4", payment: "800$", name: "Kusal", package: "Silver", count: 4 },
];

const sampleDisputes: Dispute[] = [
  {
    id: "1",
    customer: "John Doe",
    message: "Forgot my bag in your car. Can I please get it back?",
    avatar:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face",
  },
];

const AppContext = createContext<AppState | undefined>(undefined);

const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [rides] = useState<Ride[]>(sampleRides);
  const [requests, setRequests] = useState<Request[]>(sampleRequests);
  const [disputes] = useState<Dispute[]>(sampleDisputes);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsPagination, setBookingsPagination] =
    useState<BookingsPagination | null>(null);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [siderBarValue, setSideBarvalue] = useState("dashboard");
  const [guide, setGuide] = useState<any>(null);
  const params = useParams();

  const acceptRequest = (id: string) => {
    setRequests((prev) => prev.filter((req) => req.id !== id));
  };

  const declineRequest = (id: string) => {
    setRequests((prev) => prev.filter((req) => req.id !== id));
  };

  const fetchBookings = async (filters: BookingFilters = {}) => {
    if (!params?.id) return;

    setBookingsLoading(true);
    setBookingsError(null);

    try {
      const queryParams = new URLSearchParams();

      if (filters.status) queryParams.append("status", filters.status);
      if (filters.paymentStatus)
        queryParams.append("paymentStatus", filters.paymentStatus);
      if (filters.page) queryParams.append("page", filters.page.toString());
      if (filters.limit) queryParams.append("limit", filters.limit.toString());
      if (filters.sortBy) queryParams.append("sortBy", filters.sortBy);
      if (filters.sortOrder) queryParams.append("sortOrder", filters.sortOrder);

      const url = `/api/v1/bookings/getBookingsByGuide/${
        params.id
      }?${queryParams.toString()}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to fetch bookings: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success) {
        setBookings(result.data.bookings);
        setBookingsPagination(result.data.pagination);
      } else {
        throw new Error(result.message || "Failed to fetch bookings");
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setBookingsError(
        error instanceof Error ? error.message : "Failed to fetch bookings"
      );
    } finally {
      setBookingsLoading(false);
    }
  };

  const refreshBookings = async () => {
    await fetchBookings();
  };

  useEffect(() => {
    if (params?.id) {
      getGuideById();
      fetchBookings(); // Fetch bookings when guide ID is available
    }
  }, [params?.id]);

  const getGuideById = async () => {
    try {
      console.log("Fetching guide by ID:", params?.id);
      const response = await fetch(`/api/v1/guides/getGuideById/${params?.id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch guide");
      }
      const data = await response.json();
      setGuide(data.data);
    } catch (error) {
      console.error("Error fetching guide by ID:", error);
      return null;
    }
  };

  return (
    <AppContext.Provider
      value={{
        rides,
        requests,
        disputes,
        bookings,
        bookingsPagination,
        bookingsLoading,
        bookingsError,
        sidebarOpen,
        setSidebarOpen,
        acceptRequest,
        declineRequest,
        setSideBarvalue,
        siderBarValue,
        guide,
        fetchBookings,
        refreshBookings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

// Custom hook
const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
};

export { AppProvider, useApp };
