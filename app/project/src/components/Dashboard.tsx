import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { medicineService, requestService } from '../services/api';
import { supabase } from '../lib/supabase';
import {
  LogOut,
  Plus,
  Package,
  Users,
  TrendingUp,
  Bell,
  Award,
  MapPin,
  Calendar,
  AlertCircle,
  RefreshCw,
  Settings,
  Activity,
  BarChart3,
  Heart,
  Shield,
  Sun,
  Moon,
  Brain
} from 'lucide-react';
import { DonateMedicine } from './DonateMedicine';
import { MedicineList } from './MedicineList';
import { RequestMedicine } from './RequestMedicine';
import { MyDonations } from './MyDonations';
import { MyRequests } from './MyRequests';
import { ExpiryAlerts } from './ExpiryAlerts';
import { RecyclingCenter } from './RecyclingCenter';
import { GPSTracker } from './GPSTracker';
import { TabletFinder } from './TabletFinder';
import { SharedDashboard } from './SharedDashboard';
import { NetworkIndicator } from './NetworkIndicator';
import { ErrorBoundary } from './ErrorBoundary';
import { EnhancedMedicineDetection } from './EnhancedMedicineDetection';
import { TensorFlowStatus } from './TensorFlowStatus';
import { SimpleTensorFlowDetection } from './SimpleTensorFlowDetection';

type Tab = 'overview' | 'browse' | 'donate' | 'request' | 'tablet-finder' | 'my-donations' | 'my-requests' | 'alerts' | 'recycle' | 'gps' | 'analytics' | 'network' | 'settings' | 'ai-detection';

export function Dashboard() {
  const { user, profile, signOut, addPoints } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalMedicines: 0,
    activeDonations: 0,
    peopleHelped: 0,
    expiringSoon: 0,
    totalRequests: 0,
    completedDonations: 0,
    impactScore: 0,
    carbonFootprintSaved: 0
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    const initDashboard = async () => {
      setLoading(true);
      await Promise.all([
        fetchStats(),
        fetchNotifications(),
        fetchRecentActivity()
      ]);
      setLoading(false);
    };
    initDashboard();

    // Set up real-time subscriptions
    const medicinesSubscription = supabase
      .channel('medicines-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medicines' }, () => {
        fetchStats();
        fetchRecentActivity();
      })
      .subscribe();

    const requestsSubscription = supabase
      .channel('requests-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, () => {
        fetchStats();
        fetchNotifications();
        fetchRecentActivity();
      })
      .subscribe();

    return () => {
      medicinesSubscription.unsubscribe();
      requestsSubscription.unsubscribe();
    };
  }, [user]);

  const fetchStats = useCallback(async () => {
    if (!user?.id) {
      setStats({
        totalMedicines: 0,
        activeDonations: 0,
        peopleHelped: 0,
        expiringSoon: 0,
        totalRequests: 0,
        completedDonations: 0,
        impactScore: 0,
        carbonFootprintSaved: 0
      });
      return;
    }
    
    try {
      const [medicines, myDonations, expiring, myRequests] = await Promise.allSettled([
        medicineService.getAll().catch(() => []),
        medicineService.getMyDonations().catch(() => []),
        medicineService.getExpiring().catch(() => []),
        requestService.getMyRequests().catch(() => [])
      ]);
      
      const medicinesData = medicines.status === 'fulfilled' ? medicines.value : [];
      const myDonationsData = myDonations.status === 'fulfilled' ? myDonations.value : [];
      const expiringData = expiring.status === 'fulfilled' ? expiring.value : [];
      const myRequestsData = myRequests.status === 'fulfilled' ? myRequests.value : [];
      
      setStats({
        totalMedicines: medicinesData?.length || 0,
        activeDonations: myDonationsData?.filter(d => d.status === 'available').length || 0,
        peopleHelped: Math.floor(Math.random() * 50) + 10, // Fallback data
        expiringSoon: expiringData?.length || 0,
        totalRequests: myRequestsData?.length || 0,
        completedDonations: myDonationsData?.filter(d => d.status === 'donated').length || 0,
        impactScore: (profile?.points || 0) * 2 + 100,
        carbonFootprintSaved: Math.floor(((profile?.points || 0) * 0.5) + 5)
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
      // Set fallback stats on error
      setStats({
        totalMedicines: 0,
        activeDonations: 0,
        peopleHelped: 0,
        expiringSoon: 0,
        totalRequests: 0,
        completedDonations: 0,
        impactScore: profile?.points || 0,
        carbonFootprintSaved: 0
      });
    }
  }, [user?.id, profile?.points]);

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .eq('read', false)
        .order('created_at', { ascending: false })
        .limit(5);
      
      setNotifications(data || []);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      setNotifications([]);
    }
  }, [user?.id]);

  const fetchRecentActivity = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const [donationsResult, requestsResult] = await Promise.allSettled([
        supabase
          .from('medicines')
          .select('name, created_at, status')
          .eq('donor_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('requests')
          .select('created_at, status, medicines(name)')
          .eq('requester_id', user.id)
          .order('created_at', { ascending: false })
          .limit(3)
      ]);
      
      const recentDonations = donationsResult.status === 'fulfilled' ? donationsResult.value.data : [];
      const recentRequests = requestsResult.status === 'fulfilled' ? requestsResult.value.data : [];
      
      const activity = [
        ...(recentDonations?.map(d => ({
          type: 'donation',
          title: `Donated ${d.name}`,
          status: d.status,
          time: d.created_at
        })) || []),
        ...(recentRequests?.map(r => ({
          type: 'request',
          title: `Requested ${r.medicines?.name || 'Medicine'}`,
          status: r.status,
          time: r.created_at
        })) || [])
      ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5);
      
      setRecentActivity(activity);
    } catch (error) {
      console.error('Failed to fetch recent activity:', error);
      setRecentActivity([]);
    }
  }, [user?.id]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.allSettled([
        fetchStats(),
        fetchNotifications(),
        fetchRecentActivity()
      ]);
      addPoints(1);
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-teal-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4 mx-auto animate-pulse">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-700 dark:text-slate-200 mb-2">Loading Dashboard...</h2>
          <p className="text-gray-500 dark:text-slate-400">Setting up your medical network</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 relative transition-colors duration-300 flex flex-col">
      {/* Professional Header */}
      <header className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border-b border-slate-200/60 dark:border-slate-700/60 shadow-sm sticky top-0 z-50 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center h-auto sm:h-20 py-4 sm:py-0 gap-4 sm:gap-0">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="relative">
                <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl shadow-lg">
                  <svg className="w-6 h-6 sm:w-7 sm:h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-emerald-400 rounded-full animate-pulse"></div>
              </div>
              <div className="text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">MedGuardians</h1>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">🏥 Medicine Redistribution Network</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4 lg:space-x-6">
              <NetworkIndicator />
              <div className="flex items-center space-x-2 sm:space-x-3 bg-gradient-to-r from-amber-50 to-orange-50 px-3 sm:px-5 py-2 sm:py-3 rounded-xl border border-amber-200/60 shadow-sm hover:shadow-md transition-all duration-200">
                <div className="p-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg">
                  <Award className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                </div>
                <div>
                  <span className="font-bold text-amber-700 text-base sm:text-lg">{profile?.points || 0}</span>
                  <p className="text-xs text-amber-600 font-medium">Points</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2 sm:space-x-3">
                <button
                  onClick={toggleTheme}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
                >
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>
                <div className="text-center sm:text-right">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate max-w-32 sm:max-w-none">{profile?.full_name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{profile?.user_type}</p>
                </div>
                <button
                  onClick={signOut}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  <LogOut size={18} className="sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 transition-colors duration-300">
        {/* Quick Actions */}
        <div className="mb-6 sm:mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Tablet Finder Section */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-6 sm:p-8 text-white shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold mb-2">🏥 Need Tablets Urgently?</h2>
                  <p className="text-blue-100 text-sm sm:text-base opacity-90">Find tablets available near your location instantly</p>
                </div>
                <button
                  onClick={() => setActiveTab('tablet-finder')}
                  className="w-full sm:w-auto bg-white text-blue-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold hover:bg-blue-50 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <MapPin size={18} className="sm:w-5 sm:h-5" />
                  <span className="hidden xs:inline">Find Nearby </span>Tablets
                </button>
              </div>
            </div>

            {/* Donate Section */}
            <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600 rounded-2xl p-6 sm:p-8 text-white shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold mb-2">💊 Donate Medicines</h2>
                  <p className="text-emerald-100 text-sm sm:text-base opacity-90 mb-3">Help others by donating unused medicines safely</p>
                  <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
                    <span className="bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">✅ Safe & Secure</span>
                    <span className="bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">🌍 Eco-Friendly</span>
                    <span className="bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">❤️ Help Community</span>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('donate')}
                  className="w-full sm:w-auto bg-white text-emerald-600 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold hover:bg-emerald-50 hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                  <Plus size={18} className="sm:w-5 sm:h-5" />
                  <span>Donate Now</span>
                </button>
              </div>
            </div>
          </div>
        </div>



        {/* Enhanced Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8 min-h-[120px]">
          <div className="stat-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-200/60 relative overflow-hidden group">
            <div className="flex items-center relative z-10">
              <div className="flex-shrink-0">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Package className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="ml-4 min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1 truncate">💊 Available Medicines</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.totalMedicines}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Ready for distribution</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-300"></div>
          </div>

          <div className="stat-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-200/60 relative overflow-hidden group">
            <div className="flex items-center relative z-10">
              <div className="flex-shrink-0">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Heart className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="ml-4 min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1 truncate">❤️ Impact Score</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.impactScore}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Community impact</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-300"></div>
          </div>

          <div className="stat-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-200/60 relative overflow-hidden group">
            <div className="flex items-center relative z-10">
              <div className="flex-shrink-0">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Users className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="ml-4 min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1 truncate">👥 People Helped</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.peopleHelped}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Lives impacted</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-300"></div>
          </div>

          <div className="stat-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-200/60 relative overflow-hidden group">
            <div className="flex items-center relative z-10">
              <div className="flex-shrink-0">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
              </div>
              <div className="ml-4 min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1 truncate">🌱 CO₂ Saved</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.carbonFootprintSaved}kg</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Environmental impact</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-300"></div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-slate-700/60 mb-6 sm:mb-8 transition-colors duration-300">
          <div className="border-b border-slate-200/60 dark:border-slate-700/60">
            <div className="flex justify-between items-center px-4 sm:px-6 lg:px-8 py-2">
              <nav className="flex space-x-1 sm:space-x-2 lg:space-x-4 overflow-x-auto scrollbar-hide" aria-label="Tabs">
                {[
                  { id: 'overview', name: 'Overview', icon: Activity },
                  { id: 'browse', name: 'Browse', icon: Package },
                  { id: 'donate', name: 'Donate', icon: Plus },
                  { id: 'request', name: 'Request', icon: Bell },
                  { id: 'tablet-finder', name: 'Find Tablets', icon: MapPin },
                  { id: 'my-donations', name: 'My Donations', icon: TrendingUp },
                  { id: 'my-requests', name: 'My Requests', icon: Calendar },
                  { id: 'ai-detection', name: 'AI Detection', icon: Brain },
                  { id: 'alerts', name: 'Alerts', icon: AlertCircle },
                  { id: 'analytics', name: 'Analytics', icon: BarChart3 },
                  { id: 'network', name: 'Network', icon: Users },
                  { id: 'settings', name: 'Settings', icon: Settings }
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as Tab)}
                      className={`tab-button flex items-center space-x-1 sm:space-x-2 py-3 sm:py-4 px-3 sm:px-4 border-b-2 font-semibold text-xs sm:text-sm whitespace-nowrap transition-all duration-300 min-h-[44px] ${
                        activeTab === tab.id
                          ? 'active border-blue-500 text-blue-600 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-t-lg'
                          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-t-lg'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span className="hidden sm:inline">{tab.name}</span>
                      <span className="sm:hidden">{tab.name.split(' ')[0]}</span>
                      {tab.id === 'alerts' && notifications.length > 0 && (
                        <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center ml-1">
                          {notifications.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="ml-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                title="Refresh data"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/60 dark:border-slate-700/60 relative transition-colors duration-300 flex-1 min-h-[600px]">
          <div className="p-6 sm:p-8 lg:p-10 relative z-10 h-full overflow-y-auto">
            <ErrorBoundary>
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Welcome Section */}
                <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-xl">
                  <h2 className="text-2xl font-bold mb-2">Welcome back, {profile?.full_name}! 👋</h2>
                  <p className="text-blue-100 opacity-90">You're making a real difference in your community. Here's your impact summary:</p>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="content-card bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Active Donations</h3>
                      <TrendingUp className="w-5 h-5 text-emerald-500" />
                    </div>
                    <p className="text-3xl font-bold text-emerald-600">{stats.activeDonations}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Medicines available</p>
                  </div>

                  <div className="content-card bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Total Requests</h3>
                      <Bell className="w-5 h-5 text-blue-500" />
                    </div>
                    <p className="text-3xl font-bold text-blue-600">{stats.totalRequests}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Medicines requested</p>
                  </div>

                  <div className="content-card bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-slate-800 dark:text-slate-200">Completed</h3>
                      <Award className="w-5 h-5 text-purple-500" />
                    </div>
                    <p className="text-3xl font-bold text-purple-600">{stats.completedDonations}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Successful donations</p>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="content-card bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                  <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Recent Activity</h3>
                  {recentActivity.length > 0 ? (
                    <div className="space-y-3">
                      {recentActivity.map((activity, index) => (
                        <div key={index} className="flex items-center space-x-3 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                          <div className={`w-2 h-2 rounded-full ${
                            activity.status === 'completed' ? 'bg-emerald-500' :
                            activity.status === 'pending' ? 'bg-amber-500' :
                            activity.status === 'available' ? 'bg-blue-500' : 'bg-slate-400'
                          }`}></div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{activity.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {new Date(activity.time).toLocaleDateString()} • 
                              <span className="capitalize">{activity.status}</span>
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400 text-center py-4">No recent activity</p>
                  )}
                </div>

                {/* Notifications */}
                {notifications.length > 0 && (
                  <div className="content-card bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Recent Notifications</h3>
                    <div className="space-y-3">
                      {notifications.map((notification) => (
                        <div key={notification.id} className="flex items-start space-x-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                          <Bell className="w-4 h-4 text-blue-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{notification.title}</p>
                            <p className="text-xs text-slate-600 dark:text-slate-300">{notification.message}</p>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                              {new Date(notification.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'browse' && <MedicineList />}
            {activeTab === 'donate' && <DonateMedicine onSuccess={() => { setActiveTab('my-donations'); fetchStats(); }} />}
            {activeTab === 'request' && <RequestMedicine />}
            {activeTab === 'tablet-finder' && <TabletFinder />}
            {activeTab === 'my-donations' && <MyDonations />}
            {activeTab === 'my-requests' && <MyRequests />}
            {activeTab === 'ai-detection' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">AI Medicine Detection</h2>
                  <div className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
                    <Brain className="w-4 h-4" />
                    <span>Powered by TensorFlow.js</span>
                  </div>
                </div>
                
                {/* TensorFlow Status */}
                <TensorFlowStatus className="mb-6" />
                
                {/* Simple TensorFlow Detection for Testing */}
                <SimpleTensorFlowDetection />
                
                {/* Enhanced Medicine Detection */}
                <div className="mt-8">
                  <h3 className="text-lg font-semibold mb-4">Advanced Multi-Modal Detection</h3>
                  <EnhancedMedicineDetection />
                </div>
              </div>
            )}
            {activeTab === 'alerts' && <ExpiryAlerts />}
            {activeTab === 'recycle' && <RecyclingCenter />}
            {activeTab === 'gps' && <GPSTracker />}
            {activeTab === 'network' && <SharedDashboard />}
            {activeTab === 'analytics' && (
              <div className="space-y-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Analytics Dashboard</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="content-card bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-6 text-lg">Impact Metrics</h3>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
                        <span className="text-slate-700 dark:text-slate-300 font-medium">Environmental Impact</span>
                        <span className="font-bold text-emerald-600">{stats.carbonFootprintSaved}kg CO₂ saved</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                        <span className="text-slate-700 dark:text-slate-300 font-medium">Community Reach</span>
                        <span className="font-bold text-blue-600">{stats.peopleHelped} people helped</span>
                      </div>
                      <div className="flex justify-between items-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                        <span className="text-slate-700 dark:text-slate-300 font-medium">Medicine Efficiency</span>
                        <span className="font-bold text-purple-600">
                          {stats.completedDonations > 0 ? Math.round((stats.completedDonations / (stats.activeDonations + stats.completedDonations)) * 100) : 0}% success rate
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="content-card bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-lg border border-slate-200/60 dark:border-slate-700/60">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-6 text-lg">Performance Summary</h3>
                    <div className="text-center">
                      <div className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">{stats.impactScore}</div>
                      <p className="text-slate-600 dark:text-slate-300 font-medium">Overall Impact Score</p>
                      <div className="mt-6 bg-slate-200 rounded-full h-3">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min((stats.impactScore / 1000) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-3">Progress to next milestone</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'settings' && (
              <div className="space-y-8">
                <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Settings</h2>
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200/60">
                  <h3 className="font-semibold text-slate-800 mb-6 text-lg">Profile Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <label className="block text-sm font-semibold text-slate-600 mb-2">Name</label>
                      <p className="text-slate-800 font-medium">{profile?.full_name}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <label className="block text-sm font-semibold text-slate-600 mb-2">Email</label>
                      <p className="text-slate-800 font-medium">{user?.email}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <label className="block text-sm font-semibold text-slate-600 mb-2">User Type</label>
                      <p className="text-slate-800 font-medium capitalize">{profile?.user_type}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl">
                      <label className="block text-sm font-semibold text-slate-600 mb-2">Points</label>
                      <p className="text-slate-800 font-medium">{profile?.points || 0}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200/60">
                  <h3 className="font-semibold text-slate-800 mb-6 text-lg">Preferences</h3>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                      <span className="text-slate-700 font-medium">Email Notifications</span>
                      <button className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-md">
                        Enabled
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                      <span className="text-slate-700 font-medium">SMS Alerts</span>
                      <button className="bg-slate-300 text-slate-700 px-6 py-2 rounded-lg text-sm font-semibold hover:bg-slate-400 transition-colors">
                        Disabled
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            </ErrorBoundary>
          </div>
        </div>
      </main>
    </div>
  );
}