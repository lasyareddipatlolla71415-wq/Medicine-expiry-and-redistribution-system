import { useState, useCallback, useEffect } from 'react';
import { CentralAPIService, APIResponse } from '../services/centralApiService';

export function useCentralAPI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const executeAPI = useCallback(async <T>(
    apiCall: () => Promise<APIResponse<T>>
  ): Promise<T | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall();
      
      if (response.success) {
        return response.data || null;
      } else {
        setError(response.error || 'API call failed');
        return null;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    executeAPI,
    clearError: () => setError(null)
  };
}

export function useImageAnalysis() {
  const { executeAPI, loading, error } = useCentralAPI();

  const analyzeImage = useCallback(async (imageFile: File) => {
    return executeAPI(() => CentralAPIService.analyzeImage(imageFile));
  }, [executeAPI]);

  return {
    analyzeImage,
    loading,
    error
  };
}

export function useMedicineAPI() {
  const { executeAPI, loading, error } = useCentralAPI();

  const createMedicine = useCallback(async (medicineData: any, imageFile?: File) => {
    return executeAPI(() => CentralAPIService.createMedicine(medicineData, imageFile));
  }, [executeAPI]);

  const searchMedicines = useCallback(async (query: string, filters?: any) => {
    return executeAPI(() => CentralAPIService.searchMedicines(query, filters));
  }, [executeAPI]);

  return {
    createMedicine,
    searchMedicines,
    loading,
    error
  };
}

export function useRequestAPI() {
  const { executeAPI, loading, error } = useCentralAPI();

  const createRequest = useCallback(async (requestData: any) => {
    return executeAPI(() => CentralAPIService.createDistributionRequest(requestData));
  }, [executeAPI]);

  const approveRequest = useCallback(async (requestId: string, approvedBy: string) => {
    return executeAPI(() => CentralAPIService.approveRequest(requestId, approvedBy));
  }, [executeAPI]);

  return {
    createRequest,
    approveRequest,
    loading,
    error
  };
}

export function useDashboard(userId: string) {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const { executeAPI, loading, error } = useCentralAPI();

  const loadDashboard = useCallback(async () => {
    const data = await executeAPI(() => CentralAPIService.getDashboardData(userId));
    if (data) {
      setDashboardData(data);
    }
  }, [executeAPI, userId]);

  useEffect(() => {
    if (userId) {
      loadDashboard();
    }
  }, [userId, loadDashboard]);

  return {
    dashboardData,
    loading,
    error,
    refresh: loadDashboard
  };
}

export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const { executeAPI, loading, error } = useCentralAPI();

  const loadNotifications = useCallback(async () => {
    const data = await executeAPI(() => CentralAPIService.getNotifications(userId));
    if (data) {
      setNotifications(data);
    }
  }, [executeAPI, userId]);

  useEffect(() => {
    if (userId) {
      loadNotifications();
    }
  }, [userId, loadNotifications]);

  // Subscribe to real-time updates
  useEffect(() => {
    if (!userId) return;

    const subscription = CentralAPIService.subscribeToRequestUpdates(userId, () => {
      loadNotifications();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [userId, loadNotifications]);

  return {
    notifications,
    loading,
    error,
    refresh: loadNotifications
  };
}

export function useExpiryAlerts(userId: string) {
  const [expiringMedicines, setExpiringMedicines] = useState<any[]>([]);
  const { executeAPI, loading, error } = useCentralAPI();

  const checkExpiry = useCallback(async () => {
    const data = await executeAPI(() => CentralAPIService.checkExpiryAlerts(userId));
    if (data) {
      setExpiringMedicines(data);
    }
  }, [executeAPI, userId]);

  useEffect(() => {
    if (userId) {
      checkExpiry();
      // Check every hour
      const interval = setInterval(checkExpiry, 60 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [userId, checkExpiry]);

  return {
    expiringMedicines,
    loading,
    error,
    refresh: checkExpiry
  };
}

export function useLocationSearch() {
  const { executeAPI, loading, error } = useCentralAPI();

  const findNearbyMedicines = useCallback(async (location: { lat: number; lng: number }, radius?: number) => {
    return executeAPI(() => CentralAPIService.findNearbyMedicines(location, radius));
  }, [executeAPI]);

  return {
    findNearbyMedicines,
    loading,
    error
  };
}

export function useRealTimeUpdates(userId: string) {
  const [updates, setUpdates] = useState<any[]>([]);

  useEffect(() => {
    if (!userId) return;

    const medicineSubscription = CentralAPIService.subscribeToMedicineUpdates((payload) => {
      setUpdates(prev => [...prev, { type: 'medicine', payload, timestamp: new Date() }]);
    });

    const requestSubscription = CentralAPIService.subscribeToRequestUpdates(userId, (payload) => {
      setUpdates(prev => [...prev, { type: 'request', payload, timestamp: new Date() }]);
    });

    return () => {
      medicineSubscription.unsubscribe();
      requestSubscription.unsubscribe();
    };
  }, [userId]);

  const clearUpdates = useCallback(() => {
    setUpdates([]);
  }, []);

  return {
    updates,
    clearUpdates
  };
}