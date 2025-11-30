import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Bell, MapPin, Calendar, Loader2, CheckCircle, Coins, CreditCard } from 'lucide-react';
import { medicineService, requestService } from '../services/api';

export function RequestMedicine() {
  const { user, profile, addPoints } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableMedicines, setAvailableMedicines] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    medicine_id: '',
    quantity_requested: 1,
    message: '',
    payment_method: 'points'
  });
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);
  const [pointsCost, setPointsCost] = useState(0);

  useEffect(() => {
    fetchAvailableMedicines();
  }, []);

  const fetchAvailableMedicines = async () => {
    try {
      const medicines = await medicineService.getAll();
      setAvailableMedicines(medicines || []);
    } catch (error) {
      console.error('Failed to fetch medicines:', error);
    }
  };

  const calculatePointsCost = (quantity: number) => {
    return quantity * 50; // 50 points per tablet
  };

  const handleMedicineChange = (medicineId: string) => {
    const medicine = availableMedicines.find(m => m.id === medicineId);
    setSelectedMedicine(medicine);
    setFormData({ ...formData, medicine_id: medicineId });
    setPointsCost(calculatePointsCost(formData.quantity_requested));
  };

  const handleQuantityChange = (quantity: number) => {
    setFormData({ ...formData, quantity_requested: quantity });
    setPointsCost(calculatePointsCost(quantity));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Check if user has enough points
      if (formData.payment_method === 'points' && (profile?.points || 0) < pointsCost) {
        setError(`Insufficient points. You need ${pointsCost} points but only have ${profile?.points || 0}.`);
        setLoading(false);
        return;
      }

      const requestData = {
        medicine_id: formData.medicine_id,
        quantity_requested: formData.quantity_requested,
        message: formData.message,
        payment_method: formData.payment_method,
        points_cost: formData.payment_method === 'points' ? pointsCost : 0
      };

      const result = await requestService.create(requestData);
      
      if (result) {
        // Deduct points if payment method is points
        if (formData.payment_method === 'points' && addPoints) {
          addPoints(-pointsCost);
        }
        setSuccess(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="text-blue-600" size={40} />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted Successfully!</h3>
        <p className="text-gray-600 mb-4">We'll notify you when matching medicines are found.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <Bell className="text-blue-600 dark:text-blue-400 mt-0.5" size={20} />
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Request Medicine</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Use your earned points to get medicines or submit a regular request.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-amber-100 dark:bg-amber-900/30 px-3 py-2 rounded-lg">
            <Coins className="text-amber-600 dark:text-amber-400" size={16} />
            <span className="font-bold text-amber-700 dark:text-amber-300">{profile?.points || 0} Points</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Medicine *
          </label>
          <select
            value={formData.medicine_id}
            onChange={(e) => handleMedicineChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            required
          >
            <option value="">Choose an available medicine</option>
            {availableMedicines.map((medicine) => (
              <option key={medicine.id} value={medicine.id}>
                {medicine.name} - {medicine.quantity} units available (Expires: {new Date(medicine.expiry_date).toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quantity Requested *
          </label>
          <input
            type="number"
            value={formData.quantity_requested}
            onChange={(e) => handleQuantityChange(parseInt(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            min="1"
            max={selectedMedicine?.quantity || 999}
            required
          />
          {pointsCost > 0 && (
            <p className="text-sm text-blue-600 mt-1 font-medium">
              💰 Cost: {pointsCost} points ({formData.quantity_requested} × 50 points)
            </p>
          )}
        </div>
      </div>

      {/* Payment Method */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Payment Method *
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              formData.payment_method === 'points' 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setFormData({ ...formData, payment_method: 'points' })}
          >
            <div className="flex items-center gap-3">
              <Coins className="text-blue-600" size={20} />
              <div>
                <h4 className="font-semibold text-gray-900">Use Points</h4>
                <p className="text-sm text-gray-600">Redeem your earned points</p>
                <p className="text-xs text-blue-600 font-medium mt-1">
                  Available: {profile?.points || 0} points
                </p>
              </div>
            </div>
          </div>
          <div 
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
              formData.payment_method === 'request' 
                ? 'border-blue-500 bg-blue-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setFormData({ ...formData, payment_method: 'request' })}
          >
            <div className="flex items-center gap-3">
              <CreditCard className="text-green-600" size={20} />
              <div>
                <h4 className="font-semibold text-gray-900">Free Request</h4>
                <p className="text-sm text-gray-600">Submit a donation request</p>
                <p className="text-xs text-green-600 font-medium mt-1">
                  No points required
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Message (Optional)
        </label>
        <textarea
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
          rows={3}
          placeholder="Explain why you need this medicine or any additional information..."
        />
      </div>

      {/* Points Summary */}
      {formData.payment_method === 'points' && pointsCost > 0 && (
        <div className={`border-2 rounded-lg p-4 ${
          (profile?.points || 0) >= pointsCost 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900">Points Summary</h4>
              <p className="text-sm text-gray-600">
                Cost: {pointsCost} points • Available: {profile?.points || 0} points
              </p>
            </div>
            <div className={`font-bold ${
              (profile?.points || 0) >= pointsCost ? 'text-green-600' : 'text-red-600'
            }`}>
              {(profile?.points || 0) >= pointsCost ? '✅ Sufficient' : '❌ Insufficient'}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {availableMedicines.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-700">No medicines are currently available for request. Please check back later.</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || availableMedicines.length === 0 || !formData.medicine_id || 
          (formData.payment_method === 'points' && (profile?.points || 0) < pointsCost)}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={20} />
            Processing...
          </>
        ) : (
          <>
            {formData.payment_method === 'points' ? <Coins size={20} /> : <Bell size={20} />}
            {formData.payment_method === 'points' 
              ? `Redeem for ${pointsCost} Points` 
              : 'Submit Request'
            }
          </>
        )}
      </button>
    </form>
  );
}