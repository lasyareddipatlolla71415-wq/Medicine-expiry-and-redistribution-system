import { useState, useRef } from 'react';
import { Camera, Upload, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useImageAnalysis } from '../hooks/useCentralAPI';
import { MedicineInfo } from '../services/imageAnalysis';

interface ImageUploadProps {
  onMedicineDetected: (info: MedicineInfo) => void;
}

export function ImageUpload({ onMedicineDetected }: ImageUploadProps) {
  const { analyzeImage, loading, error } = useImageAnalysis();
  const [preview, setPreview] = useState<string | null>(null);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      return;
    }

    setAnalysisComplete(false);
    setPreview(URL.createObjectURL(file));

    // Simulate progress updates
    setCurrentStep('🔍 Scanning medicine package...');
    setProgress(25);
    
    setTimeout(() => {
      setCurrentStep('🤖 AI analyzing medicine...');
      setProgress(75);
    }, 500);

    const result = await analyzeImage(file);
    
    if (result) {
      setProgress(100);
      setCurrentStep('✅ Analysis complete!');
      onMedicineDetected(result);
      setAnalysisComplete(true);
    }
    
    setTimeout(() => setProgress(0), 1000);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const resetUpload = () => {
    setPreview(null);
    setAnalysisComplete(false);
    setError(null);
    setProgress(0);
    setCurrentStep('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          error ? 'border-red-300 bg-red-50' : 
          analysisComplete ? 'border-green-300 bg-green-50' :
          'border-teal-300 hover:border-teal-400'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
      >
        {preview ? (
          <div className="space-y-4">
            <img src={preview} alt="Medicine preview" className="max-h-48 mx-auto rounded shadow-md" />
            
            {loading && (
              <div className="space-y-3">
                <div className="flex items-center justify-center space-x-2 text-teal-600">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="font-medium">🤖 AI Auto-Filling All Information...</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-teal-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">{currentStep}</p>
              </div>
            )}
            
            {analysisComplete && (
              <div className="flex items-center justify-center space-x-2 text-green-600">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">✨ All medicine information auto-filled!</span>
              </div>
            )}
            
            {error && (
              <div className="flex items-center justify-center space-x-2 text-orange-600">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium text-sm">{error}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center space-x-4">
              <Upload className="h-12 w-12 text-teal-500" />
              <Camera className="h-12 w-12 text-teal-500" />
            </div>
            <div>
              <p className="text-lg font-medium text-gray-900">📸 Upload Medicine Image</p>
              <p className="text-gray-600">🤖 Advanced AI will auto-fill ALL information</p>
              <p className="text-sm text-gray-500 mt-2">Name • Dosage • Expiry • Batch • Manufacturer • Instructions</p>
              <p className="text-xs text-gray-400 mt-1">Drag and drop or click to select</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex space-x-4">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          disabled={loading}
        >
          {preview ? 'Choose Different Image' : 'Choose File'}
        </button>
        
        {preview && (
          <button
            onClick={resetUpload}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            disabled={loading}
          >
            Reset
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
      />
    </div>
  );
}