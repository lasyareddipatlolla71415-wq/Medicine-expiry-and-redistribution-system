import { supabase } from '../lib/supabase';

export interface SharedDashboardData {
  globalStats: {
    totalMedicines: number;
    totalUsers: number;
    totalDonations: number;
    totalRequests: number;
    activeDonors: number;
    activeRecipients: number;
    medicinesDistributed: number;
    impactScore: number;
  };
  recentActivity: Array<{
    id: string;
    type: 'donation' | 'request' | 'completion';
    title: string;
    location?: string;
    timestamp: string;
    anonymized: boolean;
  }>;
  medicineAvailability: Array<{
    name: string;
    totalQuantity: number;
    availableQuantity: number;
    expiringCount: number;
    locations: string[];
  }>;
  networkHealth: {
    responseRate: number;
    averageDeliveryTime: number;
    userSatisfaction: number;
    networkGrowth: number;
  };
}

class SharedDataService {
  private static instance: SharedDataService;
  private cache: SharedDashboardData | null = null;
  private lastUpdate: number = 0;
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  static getInstance(): SharedDataService {
    if (!SharedDataService.instance) {
      SharedDataService.instance = new SharedDataService();
    }
    return SharedDataService.instance;
  }

  async getSharedDashboardData(): Promise<SharedDashboardData> {
    const now = Date.now();
    
    // Return cached data if still valid
    if (this.cache && (now - this.lastUpdate) < this.CACHE_DURATION) {
      return this.cache;
    }

    try {
      const data = await this.fetchSharedData();
      this.cache = data;
      this.lastUpdate = now;
      return data;
    } catch (error) {
      console.error('Failed to fetch shared dashboard data:', error);
      // Return cached data if available, otherwise return empty data
      return this.cache || this.getEmptyData();
    }
  }

  private async fetchSharedData(): Promise<SharedDashboardData> {
    const [
      medicinesData,
      requestsData,
      usersData,
      recentActivityData
    ] = await Promise.allSettled([
      this.fetchMedicinesData(),
      this.fetchRequestsData(),
      this.fetchUsersData(),
      this.fetchRecentActivity()
    ]);
    
    const medicines = medicinesData.status === 'fulfilled' ? medicinesData.value : { total: 0, available: 0, donated: 0, availability: [] };
    const requests = requestsData.status === 'fulfilled' ? requestsData.value : { total: 0, pending: 0, completed: 0, requests: [] };
    const users = usersData.status === 'fulfilled' ? usersData.value : { total: 1, activeDonors: 0, activeRecipients: 1, users: [] };
    const activity = recentActivityData.status === 'fulfilled' ? recentActivityData.value : [];

    return {
      globalStats: {
        totalMedicines: medicines.total,
        totalUsers: users.total,
        totalDonations: medicines.donated,
        totalRequests: requests.total,
        activeDonors: users.activeDonors,
        activeRecipients: users.activeRecipients,
        medicinesDistributed: requests.completed,
        impactScore: this.calculateImpactScore(medicines, requests, users)
      },
      recentActivity: activity,
      medicineAvailability: medicines.availability,
      networkHealth: {
        responseRate: this.calculateResponseRate(requests),
        averageDeliveryTime: this.calculateAverageDeliveryTime(requests),
        userSatisfaction: 0.85,
        networkGrowth: this.calculateNetworkGrowth(users)
      }
    };
  }

  private async fetchMedicinesData() {
    const { data: medicines, error } = await supabase
      .from('medicines')
      .select('*');

    if (error) throw error;

    const total = medicines?.length || 0;
    const available = medicines?.filter(m => m.status === 'available').length || 0;
    const donated = medicines?.filter(m => m.status === 'donated').length || 0;

    // Group medicines by name for availability tracking
    const medicineGroups = medicines?.reduce((acc: any, med) => {
      if (!acc[med.name]) {
        acc[med.name] = {
          name: med.name,
          totalQuantity: 0,
          availableQuantity: 0,
          expiringCount: 0,
          locations: new Set()
        };
      }
      acc[med.name].totalQuantity += med.quantity;
      if (med.status === 'available') {
        acc[med.name].availableQuantity += med.quantity;
      }
      
      // Check if expiring within 30 days
      const expiryDate = new Date(med.expiry_date);
      const thirtyDaysFromNow = new Date();
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
      if (expiryDate <= thirtyDaysFromNow) {
        acc[med.name].expiringCount += med.quantity;
      }
      
      return acc;
    }, {}) || {};

    const availability = Object.values(medicineGroups).map((group: any) => ({
      ...group,
      locations: Array.from(group.locations)
    }));

    return { total, available, donated, availability };
  }

  private async fetchRequestsData() {
    const { data: requests, error } = await supabase
      .from('requests')
      .select('*');

    if (error) throw error;

    const total = requests?.length || 0;
    const pending = requests?.filter(r => r.status === 'pending').length || 0;
    const completed = requests?.filter(r => r.status === 'completed').length || 0;

    return { total, pending, completed, requests: requests || [] };
  }

  private async fetchUsersData() {
    // Since we're using localStorage for auth, we'll simulate this data
    // In a real app, this would query the users table
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const total = users.length;
    const activeDonors = users.filter((u: any) => u.user_type === 'donor').length;
    const activeRecipients = users.filter((u: any) => u.user_type === 'recipient').length;

    return { total, activeDonors, activeRecipients, users };
  }

  private async fetchRecentActivity() {
    try {
      // Fetch recent medicines (donations)
      const { data: recentMedicines } = await supabase
        .from('medicines')
        .select('name, created_at, status')
        .order('created_at', { ascending: false })
        .limit(10);

      // Fetch recent requests
      const { data: recentRequests } = await supabase
        .from('requests')
        .select('created_at, status, medicines(name)')
        .order('created_at', { ascending: false })
        .limit(10);

      const activity = [
        ...(recentMedicines?.map(m => ({
          id: `med-${Date.now()}-${Math.random()}`,
          type: 'donation' as const,
          title: `${m.name} donated`,
          timestamp: m.created_at,
          anonymized: true
        })) || []),
        ...(recentRequests?.map(r => ({
          id: `req-${Date.now()}-${Math.random()}`,
          type: r.status === 'completed' ? 'completion' as const : 'request' as const,
          title: `${(r as any).medicines?.name || 'Medicine'} ${r.status === 'completed' ? 'delivered' : 'requested'}`,
          timestamp: r.created_at,
          anonymized: true
        })) || [])
      ];

      return activity
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 15);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      return [];
    }
  }

  private calculateImpactScore(medicines: any, requests: any, users: any): number {
    const medicineScore = medicines.donated * 10;
    const requestScore = requests.completed * 15;
    const userScore = users.total * 5;
    return medicineScore + requestScore + userScore;
  }

  private calculateResponseRate(requests: any): number {
    if (requests.total === 0) return 0;
    return (requests.completed / requests.total) * 100;
  }

  private calculateAverageDeliveryTime(requests: any): number {
    // Mock calculation - in real app would calculate from request to completion time
    return 2.5; // days
  }

  private calculateNetworkGrowth(users: any): number {
    // Mock calculation - would compare current month to previous month
    return 15.2; // percentage growth
  }

  private getEmptyData(): SharedDashboardData {
    return {
      globalStats: {
        totalMedicines: 0,
        totalUsers: 0,
        totalDonations: 0,
        totalRequests: 0,
        activeDonors: 0,
        activeRecipients: 0,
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
    };
  }

  // Method to invalidate cache and force refresh
  invalidateCache(): void {
    this.cache = null;
    this.lastUpdate = 0;
  }

  // Subscribe to real-time updates
  subscribeToUpdates(callback: (data: SharedDashboardData) => void): () => void {
    const medicinesSubscription = supabase
      .channel('shared-medicines-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medicines' }, () => {
        this.invalidateCache();
        this.getSharedDashboardData().then(callback);
      })
      .subscribe();

    const requestsSubscription = supabase
      .channel('shared-requests-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, () => {
        this.invalidateCache();
        this.getSharedDashboardData().then(callback);
      })
      .subscribe();

    // Return unsubscribe function
    return () => {
      medicinesSubscription.unsubscribe();
      requestsSubscription.unsubscribe();
    };
  }
}

export const sharedDataService = SharedDataService.getInstance();