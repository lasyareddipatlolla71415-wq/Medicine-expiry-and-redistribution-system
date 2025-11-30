import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';

interface HealthStatus {
  database: 'healthy' | 'error' | 'checking';
  auth: 'healthy' | 'error' | 'checking';
  realtime: 'healthy' | 'error' | 'checking';
}

export function HealthCheck() {
  const [status, setStatus] = useState<HealthStatus>({
    database: 'checking',
    auth: 'checking',
    realtime: 'checking'
  });
  const [details, setDetails] = useState<string[]>([]);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    const newDetails: string[] = [];
    
    // Check database connection
    try {
      const { data, error } = await supabase.from('users').select('count').limit(1);
      if (error) throw error;
      setStatus(prev => ({ ...prev, database: 'healthy' }));
      newDetails.push('✅ Database connection successful');
    } catch (error) {
      setStatus(prev => ({ ...prev, database: 'error' }));
      newDetails.push(`❌ Database error: ${error.message}`);
    }

    // Check auth service
    try {
      const { data: { session } } = await supabase.auth.getSession();
      setStatus(prev => ({ ...prev, auth: 'healthy' }));
      newDetails.push(session ? '✅ User authenticated' : '✅ Auth service available');
    } catch (error) {
      setStatus(prev => ({ ...prev, auth: 'error' }));
      newDetails.push(`❌ Auth error: ${error.message}`);
    }

    // Check realtime connection
    try {
      const channel = supabase.channel('health-check');
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setStatus(prev => ({ ...prev, realtime: 'healthy' }));
          newDetails.push('✅ Real-time connection active');
        } else {
          setStatus(prev => ({ ...prev, realtime: 'error' }));
          newDetails.push('❌ Real-time connection failed');
        }
        setDetails([...newDetails]);
        channel.unsubscribe();
      });
    } catch (error) {
      setStatus(prev => ({ ...prev, realtime: 'error' }));
      newDetails.push(`❌ Real-time error: ${error.message}`);
    }

    setDetails(newDetails);
  };

  const getStatusIcon = (serviceStatus: string) => {
    switch (serviceStatus) {
      case 'healthy':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'checking':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      default:
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
    }
  };

  const overallHealth = Object.values(status).every(s => s === 'healthy') ? 'healthy' :
                       Object.values(status).some(s => s === 'error') ? 'error' : 'checking';

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">System Health</h3>
        <button
          onClick={checkHealth}
          className="text-sm text-teal-600 hover:text-teal-700 font-medium"
        >
          Refresh
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Database</span>
          <div className="flex items-center space-x-2">
            {getStatusIcon(status.database)}
            <span className="text-sm text-gray-600 capitalize">{status.database}</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Authentication</span>
          <div className="flex items-center space-x-2">
            {getStatusIcon(status.auth)}
            <span className="text-sm text-gray-600 capitalize">{status.auth}</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Real-time</span>
          <div className="flex items-center space-x-2">
            {getStatusIcon(status.realtime)}
            <span className="text-sm text-gray-600 capitalize">{status.realtime}</span>
          </div>
        </div>
      </div>

      <div className={`mt-4 p-3 rounded-lg ${
        overallHealth === 'healthy' ? 'bg-green-50 border border-green-200' :
        overallHealth === 'error' ? 'bg-red-50 border border-red-200' :
        'bg-blue-50 border border-blue-200'
      }`}>
        <div className="flex items-center space-x-2">
          {getStatusIcon(overallHealth)}
          <span className={`text-sm font-medium ${
            overallHealth === 'healthy' ? 'text-green-700' :
            overallHealth === 'error' ? 'text-red-700' :
            'text-blue-700'
          }`}>
            {overallHealth === 'healthy' ? 'All systems operational' :
             overallHealth === 'error' ? 'Some systems need attention' :
             'Checking system status...'}
          </span>
        </div>
      </div>

      {details.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Details:</h4>
          <div className="space-y-1">
            {details.map((detail, index) => (
              <p key={index} className="text-xs text-gray-600 font-mono bg-gray-50 p-2 rounded">
                {detail}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}