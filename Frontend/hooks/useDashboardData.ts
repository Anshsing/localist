import { useCallback, useEffect, useState } from 'react';

interface DashboardStats {
  impressions: number;
  clicks: number;
  reservations: number;
}

interface TrendingItem {
  id: number;
  title: string;
  image?: any;
}

interface Reservation {
  id: number;
  customerName: string;
  time: string;
  status?: 'pending' | 'confirmed' | 'cancelled';
}

interface DashboardData {
  stats: DashboardStats;
  shopStatus: 'OPEN' | 'CLOSED' | 'BUSY';
  trending: TrendingItem[];
  upcomingReservations: Reservation[];
}

// Custom hook for dashboard data management
export const useDashboardData = () => {
  const [data, setData] = useState<DashboardData>({
    stats: {
      impressions: 6,
      clicks: 2,
      reservations: 0
    },
    shopStatus: 'OPEN',
    trending: [
      {
        id: 1,
        title: 'Currently trending',
        image: require('../assets/images/products/product4.png')
      }
    ],
    upcomingReservations: [
      {
        id: 1,
        customerName: 'Diwakar Pandy',
        time: '6:00 PM',
        status: 'confirmed'
      },
      {
        id: 2,
        customerName: 'Prabhakar Pandy',
        time: '6:00 PM',
        status: 'pending'
      }
    ]
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate API call - replace with actual API endpoint
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In real implementation, you would:
      // const response = await fetch('/api/shop/dashboard');
      // const dashboardData = await response.json();
      // setData(dashboardData);
      
      // For now, we'll just refresh the existing data
      setData(prevData => ({
        ...prevData,
        stats: {
          ...prevData.stats,
          impressions: Math.floor(Math.random() * 50) + 1,
          clicks: Math.floor(Math.random() * 20) + 1,
          reservations: Math.floor(Math.random() * 10)
        }
      }));
      
    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error('Dashboard data fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Update shop status
  const updateShopStatus = useCallback((newStatus: 'OPEN' | 'CLOSED' | 'BUSY') => {
    setData(prevData => ({
      ...prevData,
      shopStatus: newStatus
    }));
  }, []);

  // Add new reservation
  const addReservation = useCallback((reservation: Omit<Reservation, 'id'>) => {
    const newReservation: Reservation = {
      ...reservation,
      id: Date.now(), // Simple ID generation
    };
    
    setData(prevData => ({
      ...prevData,
      upcomingReservations: [...prevData.upcomingReservations, newReservation]
    }));
  }, []);

  // Update reservation status
  const updateReservationStatus = useCallback((reservationId: number, status: Reservation['status']) => {
    setData(prevData => ({
      ...prevData,
      upcomingReservations: prevData.upcomingReservations.map(reservation =>
        reservation.id === reservationId
          ? { ...reservation, status }
          : reservation
      )
    }));
  }, []);

  // Remove reservation
  const removeReservation = useCallback((reservationId: number) => {
    setData(prevData => ({
      ...prevData,
      upcomingReservations: prevData.upcomingReservations.filter(
        reservation => reservation.id !== reservationId
      )
    }));
  }, []);

  // Initialize data on mount
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return {
    data,
    loading,
    error,
    actions: {
      refresh: fetchDashboardData,
      updateShopStatus,
      addReservation,
      updateReservationStatus,
      removeReservation
    }
  };
};

export type { DashboardData, DashboardStats, Reservation, TrendingItem };

