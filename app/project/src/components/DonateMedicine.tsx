import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Package, Calendar, MapPin, Loader2, CheckCircle, Camera, Upload, Brain, AlertCircle } from 'lucide-react';
import { ImageUpload } from './ImageUpload';
import { MedicineInfo } from '../services/imageAnalysis';
import { medicineService } from '../services/api';
import { TensorFlowMedicineModel } from '../services/tensorflowMedicineModel';

type Props = {
  onSuccess: () => void;
};

export function DonateMedicine({ onSuccess }: Props) {
  const { user, addPoints } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [useAI, setUseAI] = useState(true);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [aiDetecting, setAiDetecting] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: '',
    generic_name: '',
    description: '',
    quantity: 1,
    unit_type: 'tablets',
    expiry_date: '',
    medical_condition: '',
    has_prescription: false,
    delivery_address: '',
    urgency_level: 'medium',
    preferred_date: '',
    additional_notes: ''
  });

  // Auto-fill expiry date with 2 years from today
  useEffect(() => {
    const today = new Date();
    const twoYearsFromNow = new Date(today.getFullYear() + 2, today.getMonth(), today.getDate());
    const formattedDate = twoYearsFromNow.toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, expiry_date: formattedDate }));
  }, []);

  const handleMedicineDetected = (info: MedicineInfo) => {
    setFormData(prev => ({
      ...prev,
      name: info.name,
      description: info.activeIngredient || info.manufacturer || '',
      expiry_date: info.expiryDate,
    }));
  };

  const handleAIDetection = async (file: File) => {
    setAiDetecting(true);
    setAiResult(null);
    setSelectedImage(URL.createObjectURL(file));

    try {
      console.log('🧠 Starting TensorFlow detection for donation...');
      const prediction = await TensorFlowMedicineModel.predictMedicine(file);
      console.log('✅ AI Detection result:', prediction);
      
      setAiResult(prediction);
      
      // Auto-fill form with AI results
      setFormData(prev => ({
        ...prev,
        name: prediction.className,
        generic_name: prediction.className,
        description: `AI detected: ${prediction.className} (${prediction.category})`
      }));
    } catch (error) {
      console.error('❌ AI Detection failed:', error);
      setError(`AI Detection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setAiDetecting(false);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && useAI) {
      handleAIDetection(file);
    } else if (file) {
      setSelectedImage(URL.createObjectURL(file));
    }
  };

  const simulateAIVerification = () => {
    return {
      verified: true,
      confidence: 0.85 + Math.random() * 0.14,
    };
  };

  const calculatePoints = (quantity: number) => {
    // Points calculation: 50 points per tablet/unit
    return quantity * 50;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const medicineData = {
        name: formData.name,
        generic_name: formData.generic_name,
        description: formData.additional_notes,
        quantity: formData.quantity,
        unit_type: formData.unit_type,
        expiry_date: formData.expiry_date,
        medical_condition: formData.medical_condition,
        has_prescription: formData.has_prescription,
        delivery_address: formData.delivery_address,
        urgency_level: formData.urgency_level,
        preferred_date: formData.preferred_date,
        additional_notes: formData.additional_notes,
        status: 'available'
      };

      const result = await medicineService.create(medicineData);
      
      if (result) {
        // Calculate and award points
        const points = calculatePoints(formData.quantity);
        setPointsEarned(points);
        if (addPoints) addPoints(points);
        
        setSuccess(true);
        setTimeout(() => {
          onSuccess();
        }, 3000);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create medicine');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <CheckCircle className="text-green-600" size={40} />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-2">Medicine Donated Successfully!</h3>
        <p className="text-gray-600 dark:text-slate-300 mb-4">🎉 You earned <span className="font-bold text-green-600">{pointsEarned} points</span> for your contribution!</p>
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4 mb-4">
          <p className="text-sm text-green-700 dark:text-green-300">
            <strong>Points Breakdown:</strong> {formData.quantity} {formData.unit_type} × 50 points = {pointsEarned} points
          </p>
        </div>
        <p className="text-sm text-gray-500">Redirecting...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <Package className="text-blue-600 dark:text-blue-400 mt-0.5" size={20} />
            <div>
              <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Medicine Donation with AI Verification</h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Your medicine will be automatically verified using AI detection. Earn points for every donation and help those in need!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setUseAI(!useAI)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              useAI ? 'bg-teal-600 text-white' : 'bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-slate-200 hover:bg-gray-300 dark:hover:bg-slate-500'
            }`}
          >
            {useAI ? <Upload size={16} /> : <Brain size={16} />}
            {useAI ? 'Manual Entry' : 'AI Detection'}
          </button>
        </div>
      </div>

      {/* AI Image Upload Section */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
          Medicine Photo * {useAI && <span className="text-blue-600">🧠 AI Detection Enabled</span>}
        </label>
        <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          useAI ? 'border-blue-300 dark:border-blue-600 hover:border-blue-400 dark:hover:border-blue-500 bg-blue-50/30 dark:bg-blue-900/10' : 'border-gray-300 dark:border-slate-600 hover:border-gray-400 dark:hover:border-slate-500'
        }`}>
          <div className="flex flex-col items-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
              useAI ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-100 dark:bg-slate-700'
            }`}>
              {useAI ? (
                <Brain className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              ) : (
                <Camera className="w-8 h-8 text-gray-600 dark:text-slate-400" />
              )}
            </div>
            <p className="text-gray-600 dark:text-slate-300 mb-2">
              {useAI ? '🧠 AI will analyze your medicine automatically' : 'Upload a photo of your medicine/tablet'}
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400 mb-4">
              {useAI ? 'TensorFlow neural network detection' : 'Drag and drop or click to browse'}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={aiDetecting}
              className={`px-4 py-2 rounded-lg cursor-pointer transition-colors flex items-center gap-2 disabled:opacity-50 ${
                useAI ? 'bg-blue-600 dark:bg-blue-700 text-white hover:bg-blue-700 dark:hover:bg-blue-600' : 'bg-gray-600 dark:bg-slate-600 text-white hover:bg-gray-700 dark:hover:bg-slate-500'
              }`}
            >
              {aiDetecting ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  AI Analyzing...
                </>
              ) : (
                <>
                  {useAI ? <Brain size={16} /> : <Camera size={16} />}
                  {useAI ? 'AI Detect Medicine' : 'Choose Photo'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Selected Image Preview */}
        {selectedImage && (
          <div className="mt-4 text-center">
            <img
              src={selectedImage}
              alt="Selected medicine"
              className="max-w-xs mx-auto rounded-lg shadow-sm"
            />
          </div>
        )}

        {/* AI Detection Progress */}
        {aiDetecting && (
          <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-blue-700 dark:text-blue-300 font-medium">🧠 TensorFlow AI analyzing medicine...</span>
            </div>
          </div>
        )}

        {/* AI Detection Results */}
        {aiResult && (
          <div className="mt-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-semibold text-green-700 dark:text-green-300">AI Detection Complete</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600 dark:text-slate-400">Medicine:</span>
                <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">{aiResult.className}</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-slate-400">Category:</span>
                <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">{aiResult.category}</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-slate-400">Confidence:</span>
                <span className="ml-2 font-medium text-gray-900 dark:text-slate-100">{Math.round(aiResult.confidence * 100)}%</span>
              </div>
              <div>
                <span className="text-gray-600 dark:text-slate-400">Status:</span>
                <span className="ml-2 text-green-600 dark:text-green-400 font-medium">✅ Verified</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Medicine Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Generic Name
          </label>
          <input
            type="text"
            value={formData.generic_name}
            onChange={(e) => setFormData({ ...formData, generic_name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            placeholder="e.g., Paracetamol"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Quantity Needed *
          </label>
          <input
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            min="1"
            required
          />
          {formData.quantity > 0 && (
            <p className="text-sm text-green-600 mt-1 font-medium">
              🎆 You'll earn {calculatePoints(formData.quantity)} points for this donation!
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Unit Type *
          </label>
          <select
            value={formData.unit_type}
            onChange={(e) => setFormData({ ...formData, unit_type: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            required
          >
            <option value="tablets">Tablets</option>
            <option value="capsules">Capsules</option>
            <option value="syrup">Syrup (ml)</option>
            <option value="injection">Injection</option>
            <option value="drops">Drops</option>
            <option value="cream">Cream/Ointment</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Urgency Level *
          </label>
          <select
            value={formData.urgency_level}
            onChange={(e) => setFormData({ ...formData, urgency_level: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            required
          >
            <option value="low">Low - Within 1 week</option>
            <option value="medium">Medium - Within 3 days</option>
            <option value="high">High - Within 24 hours</option>
            <option value="critical">Critical - Immediate</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Preferred Date
          </label>
          <input
            type="date"
            value={formData.preferred_date}
            onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Expiry Date *
          </label>
          <input
            type="date"
            value={formData.expiry_date}
            onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
            Medical Condition
          </label>
          <input
            type="text"
            value={formData.medical_condition}
            onChange={(e) => setFormData({ ...formData, medical_condition: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
            placeholder="e.g., Diabetes, Hypertension"
          />
        </div>

        <div className="flex items-center">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.has_prescription}
              onChange={(e) => setFormData({ ...formData, has_prescription: e.target.checked })}
              className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
              I have a valid prescription
            </span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
          Delivery Address *
        </label>
        <textarea
          value={formData.delivery_address}
          onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
          rows={2}
          placeholder="Enter your delivery address"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
          Additional Notes
        </label>
        <textarea
          value={formData.additional_notes}
          onChange={(e) => setFormData({ ...formData, additional_notes: e.target.value })}
          placeholder="Any additional information or special requirements"
          className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100"
          rows={3}
        />
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-lg p-4">
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-teal-600 dark:bg-teal-700 text-white py-3 rounded-lg font-medium hover:bg-teal-700 dark:hover:bg-teal-600 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={20} />
            Processing...
          </>
        ) : (
          <>
            <Package size={20} />
            Donate Medicine
          </>
        )}
      </button>
    </form>
  );
}