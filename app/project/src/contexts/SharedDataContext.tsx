import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { sharedDataService, SharedDashboardData } from '../services/sharedDataService';
import { syncUtils } from '../utils/dataSyncUtils';

type SharedDataContextType = {
  sharedData: SharedDashboardData | null;
  loading: boolean;
  error: string | null;
  refreshSharedData: () => Promise<void>;
  lastUpdated: Date | null;
};

const SharedDataContext = createContext<SharedDataContextType | undefined>(undefined);

export function SharedDataProvider({ children }: { children: ReactNode }) {
  const [sharedData, setSharedData] = useState<SharedDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    loadSharedData();
    
    // Initialize sync manager
    syncUtils.initialize();

    // Subscribe to real-time updates
    const unsubscribe = sharedDataService.subscribeToUpdates((data) => {
      setSharedData(data);
      setLastUpdated(new Date());
      setError(null);
    });

    // Subscribe to sync events
    const syncUnsubscribe = syncUtils.subscribeToAllEvents(() => {
      refreshSharedData();
    });

    // Set up periodic refresh (every 5 minutes)
    const interval = setInterval(() => {
      refreshSharedData();
    }, 5 * 60 * 1000);

    return () => {
      unsubscribe();
      syncUnsubscribe();
      clearInterval(interval);
    };
  }, []);

  const loadSharedData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await Promise.race([
        sharedDataService.getSharedDashboardData(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 10000))
      ]) as SharedDashboardData;
      setSharedData(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to load shared data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load shared data');
      // Set fallback data
      if (!sharedData) {
        setSharedData({
          globalStats: {
            totalMedicines: 0,
            totalUsers: 1,
            totalDonations: 0,
            totalRequests: 0,
            activeDonors: 0,
            activeRecipients: 1,
            medicinesDistributed: 0,
            impactScore: 0
          },
          recentActivity: [],
          medicineAvailability: [],
          networkHealth: {
            responseRate: 0,
            averageDeliveryTime: 0,
            userSatisfaction: 0,
            networkGrowth: 0
          }
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const refreshSharedData = async () => {
    try {
      setError(null);
      sharedDataService.invalidateCache();
      const data = await Promise.race([
        sharedDataService.getSharedDashboardData(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 8000))
      ]) as SharedDashboardData;
      setSharedData(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to refresh shared data:', err);
      setError(err instanceof Error ? err.message : 'Failed to refresh shared data');
    }
  };

  return (
    <SharedDataContext.Provider value={{
      sharedData,
      loading,
      error,
      refreshSharedData,
      lastUpdated
    }}>
      {children}
    </SharedDataContext.Provider>
  );
}

export function useSharedData() {
  const context = useContext(SharedDataContext);
  if (context === undefined) {
    throw new Error('useSharedData must be used within a SharedDataProvider');
  }
  return context;
}