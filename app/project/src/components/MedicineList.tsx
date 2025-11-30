import { useState, useEffect } from 'react';
import { Search, Package, Calendar, MapPin, User, Filter } from 'lucide-react';
import { medicineService } from '../services/api';

interface Medicine {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  expiry_date: string;
  donor_id: string;
  status: string;
  created_at: string;
  updated_at: string;
}
import { useAuth } from '../contexts/AuthContext';

export function MedicineList() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const data = await medicineService.getAll();
      setMedicines(data || []);
    } catch (error) {
      console.error('Failed to fetch medicines:', error);
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchMedicines();
      return;
    }

    setLoading(true);
    try {
      const data = await medicineService.getAll();
      const filtered = (data || []).filter(med => 
        med.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setMedicines(filtered);
    } catch (error) {
      console.error('Search failed:', error);
      setMedicines([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredMedicines = medicines.filter(medicine => {
    if (!categoryFilter) return true;
    // For now, filter by medicine name containing category keywords
    const name = medicine.name.toLowerCase();
    const category = categoryFilter.toLowerCase();
    return name.includes(category) || name.includes(category.replace('-', ' '));
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search medicines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
        >
          Search
        </button>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        >
          <option value="">All Categories</option>
          <option value="pain-relief">Pain Relief</option>
          <option value="antibiotics">Antibiotics</option>
          <option value="cardiovascular">Cardiovascular</option>
          <option value="diabetes">Diabetes</option>
          <option value="respiratory">Respiratory</option>
          <option value="digestive">Digestive</option>
          <option value="vitamins">Vitamins</option>
        </select>
      </div>

      {filteredMedicines.length === 0 ? (
        <div className="text-center py-12">
          <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No medicines found</h3>
          <p className="text-gray-600">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMedicines.map((medicine) => (
            <MedicineCard key={medicine.id} medicine={medicine} />
          ))}
        </div>
      )}
    </div>
  );
}

function MedicineCard({ medicine }: { medicine: Medicine & { profiles?: any } }) {
  const { user } = useAuth();
  const [requesting, setRequesting] = useState(false);

  const handleRequest = async () => {
    if (!user) return;
    
    setRequesting(true);
    try {
      // This would open a request modal or navigate to request page
      console.log('Request medicine:', medicine.id);
    } catch (error) {
      console.error('Failed to request medicine:', error);
    } finally {
      setRequesting(false);
    }
  };

  const isExpiringSoon = () => {
    const expiryDate = new Date(medicine.expiry_date);
    const today = new Date();
    const daysUntilExpiry = Math.floor((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{medicine.name}</h3>
          {medicine.description && (
            <p className="text-sm text-gray-600 mb-2">{medicine.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Package size={14} />
              {medicine.quantity} units
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              Exp: {new Date(medicine.expiry_date).toLocaleDateString()}
            </span>
          </div>
        </div>
        {isExpiringSoon() && (
          <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
            Expiring Soon
          </span>
        )}
      </div>

      <div className="space-y-2 mb-4">
        {medicine.description && (
          <p className="text-sm text-gray-600">
            <strong>Description:</strong> {medicine.description}
          </p>
        )}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <User size={14} />
          <span>Donor</span>
          <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full capitalize">
            {medicine.status}
          </span>
        </div>
      </div>



      <button
        onClick={handleRequest}
        disabled={requesting || medicine.donor_id === user?.id}
        className="w-full bg-teal-600 text-white py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {requesting ? 'Requesting...' : medicine.donor_id === user?.id ? 'Your Medicine' : 'Request Medicine'}
      </button>
    </div>
  );
}