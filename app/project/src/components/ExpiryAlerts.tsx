import { useState, useEffect } from 'react';
import { AlertCircle, Calendar, Package, TrendingUp } from 'lucide-react';
import { medicineService, aiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

type Medicine = {
  id: string;
  name: string;
  description?: string;
  quantity: number;
  expiry_date: string;
  status: string;
  donor_id: string;
  created_at: string;
  updated_at: string;
};

type MedicineWithAlert = Medicine & {
  days_until_expiry: number;
};

export function ExpiryAlerts() {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<MedicineWithAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState<Map<string, any>>(new Map());

  useEffect(() => {
    if (user) {
      fetchExpiringMedicines();
      generateAIPredictions();
    }
  }, [user]);

  const fetchExpiringMedicines = async () => {
    try {
      const data = await medicineService.getExpiring();
      const medicinesWithDays = (data || []).map((med: Medicine) => {
        const today = new Date();
        const expiry = new Date(med.expiry_date);
        const diffTime = expiry.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return { ...med, days_until_expiry: diffDays };
      });
      setMedicines(medicinesWithDays);
    } catch (error) {
      console.error('Failed to fetch expiring medicines:', error);
      setMedicines([]);
    }
    setLoading(false);
  };

  const generateAIPredictions = async () => {
    try {
      const data = await aiService.getExpiryPredictions();
      const predictionMap = new Map();
      data.predictions.forEach((prediction: any) => {
        predictionMap.set(prediction.medicine_id, prediction);
      });
      setPredictions(predictionMap);
    } catch (error) {
      console.error('Failed to fetch AI predictions:', error);
    }
  };

  const getAlertLevel = (days: number) => {
    if (days <= 7) return { color: 'bg-red-100 border-red-300 text-red-700', label: 'Critical', icon: '🚨' };
    if (days <= 30) return { color: 'bg-orange-100 border-orange-300 text-orange-700', label: 'Urgent', icon: '⚠️' };
    if (days <= 60) return { color: 'bg-yellow-100 border-yellow-300 text-yellow-700', label: 'Warning', icon: '⚡' };
    return { color: 'bg-blue-100 border-blue-300 text-blue-700', label: 'Notice', icon: 'ℹ️' };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  if (medicines.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="mx-auto text-gray-400 mb-4" size={48} />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No expiring medicines</h3>
        <p className="text-gray-600">All your donations are valid for more than 90 days</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <TrendingUp className="text-teal-600 mt-0.5" size={24} />
          <div>
            <h3 className="font-semibold text-teal-900 mb-2">AI-Powered Expiry Management</h3>
            <p className="text-sm text-teal-700">
              Our predictive AI analyzes demand patterns and suggests optimal redistribution strategies for medicines nearing expiry.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {medicines.map((medicine) => {
          const alert = getAlertLevel(medicine.days_until_expiry);
          const prediction = predictions.get(medicine.id);

          return (
            <div key={medicine.id} className={`border-2 rounded-lg p-4 ${alert.color}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{alert.icon}</span>
                    <div>
                      <h3 className="font-semibold text-lg">{medicine.name}</h3>
                      {medicine.description && (
                        <p className="text-sm opacity-80">{medicine.description}</p>
                      )}
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 bg-white bg-opacity-50 rounded-full text-xs font-bold">
                  {alert.label}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={16} />
                  <span>
                    <strong>{medicine.days_until_expiry}</strong> days until expiry
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Package size={16} />
                  <span>
                    {medicine.quantity} units available
                  </span>
                </div>
              </div>

              {prediction && (
                <div className="bg-white bg-opacity-70 rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span className="font-semibold text-sm">AI Predictions</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="opacity-75">Demand Score</p>
                      <p className="font-bold text-lg">{prediction.demand_score}%</p>
                    </div>
                    <div>
                      <p className="opacity-75">Redistribution Chance</p>
                      <p className="font-bold text-lg">{prediction.redistribution_chance}%</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-300 mt-2">
                    <p className="text-xs opacity-75 mb-1">Recommended Action:</p>
                    <p className="font-semibold text-sm capitalize">
                      {prediction.optimal_action.replace('_', ' ')} • {prediction.recommended_recipients} potential recipients
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-current border-opacity-20">
                <p className="text-xs opacity-75">
                  Expires on: {new Date(medicine.expiry_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}