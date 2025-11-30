import { useState, useEffect } from 'react';
import { Package, Calendar, MapPin, Eye } from 'lucide-react';
import { medicineService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export function MyDonations() {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDonations();
    }
  }, [user]);

  const fetchDonations = async () => {
    try {
      const data = await medicineService.getMyDonations();
      setDonations(data || []);
    } catch (error) {
      console.error('Failed to fetch donations:', error);
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'reserved': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'expired': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Donations</h2>
        <div className="text-sm text-gray-500">
          Total: {donations.length} donations
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
        </div>
      ) : (
        <div className="grid gap-4">
          {donations.map((donation) => (
            <div key={donation.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Package className="text-teal-600" size={20} />
                    <h3 className="text-lg font-semibold text-gray-900">{donation.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}>
                      {donation.status}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Package size={16} />
                      <span>{donation.quantity} units</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>Donated: {new Date(donation.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>Expires: {new Date(donation.expiry_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                  
                  {donation.description && (
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Description:</span> {donation.description}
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

      {donations.length === 0 && (
        <div className="text-center py-12">
          <Package className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No donations yet</h3>
          <p className="text-gray-500">Start donating medicines to help others in need.</p>
        </div>
      )}
    </div>
  );
}