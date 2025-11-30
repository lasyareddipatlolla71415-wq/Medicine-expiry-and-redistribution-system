import { useState, useEffect } from 'react';
import { Bell, Calendar, MapPin, Eye, Clock } from 'lucide-react';
import { requestService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchRequests();
    }
  }, [user]);

  const fetchRequests = async () => {
    try {
      const data = await requestService.getMyRequests();
      setRequests(data || []);
    } catch (error) {
      console.error('Failed to fetch requests:', error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'matched': return 'bg-green-100 text-green-800';
      case 'fulfilled': return 'bg-blue-100 text-blue-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Requests</h2>
        <div className="text-sm text-gray-500">
          Total: {requests.length} requests
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
        </div>
      ) : (
        <div className="grid gap-4">
          {requests.map((request) => (
            <div key={request.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Bell className="text-blue-600" size={20} />
                    <h3 className="text-lg font-semibold text-gray-900">
                      {request.medicines?.name || 'Medicine Request'}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Bell size={16} />
                      <span>{request.quantity_requested} units needed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>Requested: {new Date(request.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>Expires: {request.medicines?.expiry_date ? new Date(request.medicines.expiry_date).toLocaleDateString() : 'N/A'}</span>
                    </div>
                  </div>
                  
                  {request.message && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Message:</span> {request.message}
                    </div>
                  )}
                  
                  {request.medicines?.description && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Description:</span> {request.medicines.description}
                    </div>
                  )}
                </div>
                
                <button className="ml-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                  <Eye size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {requests.length === 0 && (
        <div className="text-center py-12">
          <Bell className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No requests yet</h3>
          <p className="text-gray-500">Submit a request when you need medicines.</p>
        </div>
      )}
    </div>
  );
}