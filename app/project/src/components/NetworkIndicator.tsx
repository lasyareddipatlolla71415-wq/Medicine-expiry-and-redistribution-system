import { useState, useEffect } from 'react';
import { useSharedData } from '../contexts/SharedDataContext';
import { Globe, Users, Package, TrendingUp, Wifi, WifiOff } from 'lucide-react';

export function NetworkIndicator() {
  const { sharedData, loading, error, lastUpdated } = useSharedData();
  const [isExpanded, setIsExpanded] = useState(false);

  if (loading || error || !sharedData) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 dark:bg-slate-700 rounded-lg">
        <WifiOff className="w-4 h-4 text-slate-400" />
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {loading ? 'Connecting...' : 'Network Offline'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200/60 dark:border-blue-700/60 hover:shadow-md transition-all duration-200"
      >
        <div className="flex items-center gap-1">
          <Wifi className="w-4 h-4 text-blue-600" />
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        </div>
        <div className="text-left">
          <div className="text-xs font-semibold text-blue-700 dark:text-blue-300">Network Live</div>
          <div className="text-xs text-blue-600 dark:text-blue-400">
            {sharedData.globalStats.totalUsers} users • {sharedData.globalStats.totalMedicines} medicines
          </div>
        </div>
      </button>

      {isExpanded && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200/60 dark:border-slate-700/60 p-4 z-50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Network Status</h3>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Users className="w-5 h-5 text-blue-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-blue-600">{sharedData.globalStats.totalUsers}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Active Users</div>
            </div>
            <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <Package className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <div className="text-lg font-bold text-emerald-600">{sharedData.globalStats.totalMedicines}</div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Medicines</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600 dark:text-slate-400">Donations Today</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{sharedData.globalStats.totalDonations}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600 dark:text-slate-400">Requests Fulfilled</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{sharedData.globalStats.medicinesDistributed}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600 dark:text-slate-400">Network Health</span>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-semibold text-green-600">Excellent</span>
              </div>
            </div>
          </div>

          {lastUpdated && (
            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-700">
              <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}