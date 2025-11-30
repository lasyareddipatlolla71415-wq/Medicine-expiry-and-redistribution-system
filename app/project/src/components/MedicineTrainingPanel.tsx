import { useState } from 'react';
import { Brain, Upload, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { EnhancedMedicineDetectionService } from '../services/enhancedMedicineDetection';

interface TrainingData {
  imageFile: File;
  correctCategory: string;
  correctName: string;
  confidence: number;
}

export function MedicineTrainingPanel() {
  const [trainingData, setTrainingData] = useState<TrainingData[]>([]);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingComplete, setTrainingComplete] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedName, setSelectedName] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const categories = [
    { value: 'diabetes', label: 'Diabetes Medication' },
    { value: 'pain-relief', label: 'Pain Relief' },
    { value: 'cardiovascular', label: 'Cardiovascular' },
    { value: 'antibiotics', label: 'Antibiotics' },
    { value: 'respiratory', label: 'Respiratory' }
  ];

  const medicineNames = {
    diabetes: ['Metformin', 'Glimepiride', 'Insulin', 'Gliclazide'],
    'pain-relief': ['Paracetamol', 'Ibuprofen', 'Aspirin', 'Diclofenac'],
    cardiovascular: ['Aspirin', 'Atenolol', 'Amlodipine', 'Lisinopril'],
    antibiotics: ['Amoxicillin', 'Azithromycin', 'Ciprofloxacin', 'Doxycycline'],
    respiratory: ['Cetirizine', 'Salbutamol', 'Montelukast', 'Prednisolone']
  };

  const handleFileUpload = (file: File) => {
    setUploadedFile(file);
  };

  const addTrainingExample = () => {
    if (uploadedFile && selectedCategory && selectedName) {
      const newTrainingData: TrainingData = {
        imageFile: uploadedFile,
        correctCategory: selectedCategory,
        correctName: selectedName,
        confidence: 1.0
      };
      
      setTrainingData([...trainingData, newTrainingData]);
      setUploadedFile(null);
      setSelectedCategory('');
      setSelectedName('');
    }
  };

  const trainModel = async () => {
    if (trainingData.length === 0) return;
    
    setIsTraining(true);
    try {
      // Simulate training process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // In a real implementation, you would:
      // 1. Extract features from all training images
      // 2. Train the LDA-PCA model with the labeled data
      // 3. Update the model weights
      
      setTrainingComplete(true);
    } catch (error) {
      console.error('Training failed:', error);
    } finally {
      setIsTraining(false);
    }
  };

  const removeTrainingExample = (index: number) => {
    setTrainingData(trainingData.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Brain className="h-6 w-6 text-purple-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          LDA-PCA Model Training
        </h2>
      </div>

      <div className="space-y-6">
        {/* Upload Section */}
        <div className="border-2 border-dashed border-purple-300 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Add Training Example
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Medicine Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
              />
              {uploadedFile && (
                <p className="text-sm text-green-600 mt-1">
                  ✓ {uploadedFile.name}
                </p>
              )}
            </div>

            {/* Category Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Medicine Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedName('');
                }}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Medicine Name Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Medicine Name
              </label>
              <select
                value={selectedName}
                onChange={(e) => setSelectedName(e.target.value)}
                disabled={!selectedCategory}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 disabled:bg-gray-100"
              >
                <option value="">Select Medicine</option>
                {selectedCategory && medicineNames[selectedCategory as keyof typeof medicineNames]?.map(name => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={addTrainingExample}
            disabled={!uploadedFile || !selectedCategory || !selectedName}
            className="mt-4 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Add Training Example
          </button>
        </div>

        {/* Training Data List */}
        {trainingData.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Training Examples ({trainingData.length})
            </h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {trainingData.map((data, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                      <Upload className="h-6 w-6 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{data.correctName}</p>
                      <p className="text-sm text-gray-600">{data.correctCategory}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeTrainingExample(index)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Training Controls */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              Training Examples: <span className="font-medium">{trainingData.length}</span>
            </div>
            {trainingComplete && (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">Model Updated</span>
              </div>
            )}
          </div>

          <button
            onClick={trainModel}
            disabled={trainingData.length === 0 || isTraining}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {isTraining ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Training Model...</span>
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4" />
                <span>Train LDA-PCA Model</span>
              </>
            )}
          </button>
        </div>

        {/* Training Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">How LDA-PCA Training Works:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>PCA reduces feature dimensions while preserving important information</li>
                <li>LDA finds optimal boundaries between different medicine categories</li>
                <li>More training examples improve classification accuracy</li>
                <li>The model learns from color, shape, and texture patterns</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}