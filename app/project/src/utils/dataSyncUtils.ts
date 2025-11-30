import { supabase } from '../lib/supabase';

export interface SyncEvent {
  type: 'medicine_added' | 'medicine_updated' | 'request_created' | 'request_updated' | 'user_joined';
  data: any;
  userId: string;
  timestamp: string;
}

class DataSyncManager {
  private static instance: DataSyncManager;
  private eventListeners: Map<string, ((event: SyncEvent) => void)[]> = new Map();
  private isConnected = false;

  static getInstance(): DataSyncManager {
    if (!DataSyncManager.instance) {
      DataSyncManager.instance = new DataSyncManager();
    }
    return DataSyncManager.instance;
  }

  // Initialize real-time synchronization
  async initialize() {
    if (this.isConnected) return;

    try {
      // Subscribe to medicines table changes
      supabase
        .channel('medicines-sync')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'medicines' }, (payload) => {
          this.broadcastEvent({
            type: 'medicine_added',
            data: payload.new,
            userId: payload.new.donor_id,
            timestamp: new Date().toISOString()
          });
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'medicines' }, (payload) => {
          this.broadcastEvent({
            type: 'medicine_updated',
            data: payload.new,
            userId: payload.new.donor_id,
            timestamp: new Date().toISOString()
          });
        })
        .subscribe();

      // Subscribe to requests table changes
      supabase
        .channel('requests-sync')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests' }, (payload) => {
          this.broadcastEvent({
            type: 'request_created',
            data: payload.new,
            userId: payload.new.requester_id,
            timestamp: new Date().toISOString()
          });
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'requests' }, (payload) => {
          this.broadcastEvent({
            type: 'request_updated',
            data: payload.new,
            userId: payload.new.requester_id,
            timestamp: new Date().toISOString()
          });
        })
        .subscribe();

      this.isConnected = true;
      console.log('Data synchronization initialized');
    } catch (error) {
      console.error('Failed to initialize data sync:', error);
    }
  }

  // Subscribe to specific event types
  subscribe(eventType: string, callback: (event: SyncEvent) => void): () => void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, []);
    }
    
    this.eventListeners.get(eventType)!.push(callback);

    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(eventType);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    };
  }

  // Broadcast events to all subscribers
  private broadcastEvent(event: SyncEvent) {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error('Error in sync event callback:', error);
        }
      });
    }

    // Also broadcast to 'all' listeners
    const allListeners = this.eventListeners.get('all');
    if (allListeners) {
      allListeners.forEach(callback => {
        try {
          callback(event);
        } catch (error) {
          console.error('Error in sync event callback:', error);
        }
      });
    }
  }

  // Manually trigger a sync event (for localStorage-based changes)
  triggerSyncEvent(event: SyncEvent) {
    this.broadcastEvent(event);
  }

  // Get connection status
  isConnectedToNetwork(): boolean {
    return this.isConnected;
  }

  // Disconnect from sync
  disconnect() {
    this.isConnected = false;
    this.eventListeners.clear();
  }
}

export const dataSyncManager = DataSyncManager.getInstance();

export const syncUtils = {
  notifyMedicineAdded: (medicine: any, userId: string) => {
    dataSyncManager.triggerSyncEvent({
      type: 'medicine_added',
      data: medicine,
      userId,
      timestamp: new Date().toISOString()
    });
  },

  notifyRequestCreated: (request: any, userId: string) => {
    dataSyncManager.triggerSyncEvent({
      type: 'request_created',
      data: request,
      userId,
      timestamp: new Date().toISOString()
    });
  },

  subscribeToAllEvents: (callback: (event: SyncEvent) => void) => {
    return dataSyncManager.subscribe('all', callback);
  },

  initialize: () => {
    return dataSyncManager.initialize();
  }
};