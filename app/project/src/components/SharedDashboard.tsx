import { useState, useEffect } from 'react';
import { sharedDataService, SharedDashboardData } from '../services/sharedDataService';
import { 
  Users, 
  Package, 
  TrendingUp, 
  Activity, 
  Globe, 
  Heart,
  Clock,
  Target,
  AlertCircle,
  CheckCircle,
  RefreshCw
} from 'lucide-react';

export function SharedDashboard() {
  const [sharedData, setSharedData] = useState<SharedDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSharedData();

    // Subscribe to real-time updates
    const unsubscribe = sharedDataService.subscribeToUpdates((data) => {
      setSharedData(data);
    });

    return unsubscribe;
  }, []);

  const loadSharedData = async () => {
    try {
      setLoading(true);
      const data = await sharedDataService.getSharedDashboardData();
      setSharedData(data);
    } catch (error) {
      console.error('Failed to load shared dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    sharedDataService.invalidateCache();
    await loadSharedData();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 mx-auto animate-pulse">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Loading Network Data...</h3>
          <p className="text-slate-500 dark:text-slate-400">Gathering insights from the community</p>
        </div>
      </div>
    );
  }

  if (!sharedData) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-2">Unable to Load Network Data</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-4">There was an issue connecting to the network</p>
        <button
          onClick={handleRefresh}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2">🌐 Network Overview</h2>
          <p className="text-slate-600 dark:text-slate-300">Real-time insights from the entire MedGuardians community</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl p-6 border border-blue-200/60 dark:border-blue-700/60">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
              <Package className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-blue-600">{sharedData.globalStats.totalMedicines}</span>
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">Total Medicines</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Available in network</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 rounded-2xl p-6 border border-emerald-200/60 dark:border-emerald-700/60">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-emerald-600">{sharedData.globalStats.totalUsers}</span>
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">Active Users</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Community members</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-2xl p-6 border border-purple-200/60 dark:border-purple-700/60">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-purple-600">{sharedData.globalStats.medicinesDistributed}</span>
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">Medicines Distributed</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Successfully delivered</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-2xl p-6 border border-orange-200/60 dark:border-orange-700/60">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-orange-600">{sharedData.globalStats.impactScore.toLocaleString()}</span>
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200">Network Impact</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">Community score</p>
        </div>
      </div>

      {/* Network Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-6">Network Health</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-green-500" />
                <span className="text-slate-700 dark:text-slate-300">Response Rate</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-green-600">{sharedData.networkHealth.responseRate.toFixed(1)}%</span>
                <p className="text-xs text-slate-500">Success rate</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className="text-slate-700 dark:text-slate-300">Avg. Delivery Time</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-blue-600">{sharedData.networkHealth.averageDeliveryTime}</span>
                <p className="text-xs text-slate-500">days</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-5 h-5 text-pink-500" />
                <span className="text-slate-700 dark:text-slate-300">User Satisfaction</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-pink-600">{(sharedData.networkHealth.userSatisfaction * 100).toFixed(0)}%</span>
                <p className="text-xs text-slate-500">satisfaction</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-purple-500" />
                <span className="text-slate-700 dark:text-slate-300">Network Growth</span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-purple-600">+{sharedData.networkHealth.networkGrowth.toFixed(1)}%</span>
                <p className="text-xs text-slate-500">this month</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-6">Community Activity</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {sharedData.recentActivity.length > 0 ? (
              sharedData.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'completion' ? 'bg-green-500' :
                    activity.type === 'donation' ? 'bg-blue-500' : 'bg-orange-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{activity.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(activity.timestamp).toLocaleDateString()} • 
                      {activity.anonymized ? ' Anonymous' : ' Public'}
                    </p>
                  </div>
                  {activity.type === 'completion' && <CheckCircle className="w-4 h-4 text-green-500" />}
                </div>
              ))
            ) : (
              <p className="text-slate-500 dark:text-slate-400 text-center py-4">No recent activity</p>
            )}
          </div>
        </div>
      </div>

      {/* Medicine Availability */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
        <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-6">Medicine Availability</h3>
        {sharedData.medicineAvailability.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sharedData.medicineAvailability.slice(0, 9).map((medicine, index) => (
              <div key={index} className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <h4 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">{medicine.name}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Available:</span>
                    <span className="font-medium text-green-600">{medicine.availableQuantity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Total:</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{medicine.totalQuantity}</span>
                  </div>
                  {medicine.expiringCount > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-600 dark:text-slate-400">Expiring:</span>
                      <span className="font-medium text-orange-600">{medicine.expiringCount}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 dark:text-slate-400 text-center py-8">No medicine data available</p>
        )}
      </div>

      {/* User Distribution */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
        <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-6">Community Distribution</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div className="text-2xl font-bold text-blue-600">{sharedData.globalStats.activeDonors}</div>
            <p className="text-slate-600 dark:text-slate-400">Active Donors</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <div className="text-2xl font-bold text-emerald-600">{sharedData.globalStats.activeRecipients}</div>
            <p className="text-slate-600 dark:text-slate-400">Active Recipients</p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <div className="text-2xl font-bold text-purple-600">{sharedData.globalStats.totalRequests}</div>
            <p className="text-slate-600 dark:text-slate-400">Total Requests</p>
          </div>
        </div>
      </div>
    </div>
  );
}