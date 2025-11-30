import React, { useState, useRef } from 'react';
import { Upload, Brain, CheckCircle, AlertCircle } from 'lucide-react';
import { TensorFlowMedicineModel } from '../services/tensorflowMedicineModel';

export const SimpleTensorFlowDetection: React.FC = () => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedImage(URL.createObjectURL(file));
    setIsDetecting(true);
    setResult(null);
    setError(null);

    try {
      console.log('🧠 Starting TensorFlow detection...');
      const prediction = await TensorFlowMedicineModel.predictMedicine(file);
      console.log('✅ TensorFlow prediction:', prediction);
      setResult(prediction);
    } catch (error) {
      console.error('❌ TensorFlow detection failed:', error);
      setError(`Detection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsDetecting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          🧠 TensorFlow Medicine Detection
        </h2>
        <p className="text-gray-600">
          Direct TensorFlow.js neural network prediction
        </p>
      </div>

      {/* Upload Button */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isDetecting}
          className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Upload className="w-5 h-5" />
          {isDetecting ? 'Analyzing...' : 'Upload Medicine Image'}
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Selected Image */}
      {selectedImage && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Selected Image</h3>
          <img
            src={selectedImage}
            alt="Selected medicine"
            className="w-full max-w-sm mx-auto rounded-lg shadow-sm"
          />
        </div>
      )}

      {/* Detection Progress */}
      {isDetecting && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="text-lg font-medium">🧠 TensorFlow AI analyzing...</span>
          </div>
          <div className="mt-4 text-center">
            <div className="flex items-center justify-center space-x-2 text-sm text-blue-600">
              <Brain className="w-4 h-4" />
              <span>Processing with neural network...</span>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <span className="text-red-700 font-medium">Error</span>
          </div>
          <p className="text-red-600 mt-1">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="w-6 h-6 text-green-500" />
            <h3 className="text-xl font-bold text-gray-900">TensorFlow Prediction</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name</label>
              <div className="text-lg font-semibold text-gray-900">{result.className}</div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <div className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {result.category}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confidence</label>
              <div className="flex items-center space-x-3">
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{ width: `${result.confidence * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{Math.round(result.confidence * 100)}%</span>
              </div>
            </div>

            {result.topPredictions && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Top Predictions</label>
                <div className="space-y-2">
                  {result.topPredictions.slice(0, 3).map((pred: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm">{index + 1}. {pred.className}</span>
                      <span className="text-sm font-medium">{Math.round(pred.confidence * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};