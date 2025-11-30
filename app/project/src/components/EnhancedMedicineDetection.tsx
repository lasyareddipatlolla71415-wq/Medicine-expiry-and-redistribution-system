import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, Zap, Brain, Eye, Scan, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { UnifiedAIDetectionService, UnifiedDetectionResult } from '../services/unifiedAIDetectionService';

export const EnhancedMedicineDetection: React.FC = () => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [result, setResult] = useState<UnifiedDetectionResult | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [detectionOptions, setDetectionOptions] = useState({
    useOCR: false,
    useTensorFlow: true,
    useBarcode: false,
    useGoogleVision: false,
    collectTrainingData: true
  });
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoMode, setIsVideoMode] = useState(false);

  const handleFileSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedImage(URL.createObjectURL(file));
    setIsDetecting(true);
    setResult(null);

    try {
      setError(null);
      console.log('🧠 Starting TensorFlow detection...');
      const detectionResult = await UnifiedAIDetectionService.detectMedicine(file, detectionOptions);
      console.log('✅ Detection completed:', detectionResult);
      setResult(detectionResult);
    } catch (error) {
      console.error('❌ Detection failed:', error);
      setError(`Detection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsDetecting(false);
    }
  }, [detectionOptions]);

  const startVideoMode = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsVideoMode(true);
      }
    } catch (error) {
      console.error('Camera access failed:', error);
      alert('Camera access denied or not available');
    }
  }, []);

  const captureFromVideo = useCallback(async () => {
    if (!videoRef.current) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);

    canvas.toBlob(async (blob) => {
      if (!blob) return;
      
      const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
      setSelectedImage(URL.createObjectURL(file));
      setIsDetecting(true);
      setResult(null);

      try {
        setError(null);
        console.log('📸 Starting camera detection...');
        const detectionResult = await UnifiedAIDetectionService.detectMedicine(file, detectionOptions);
        console.log('✅ Camera detection completed:', detectionResult);
        setResult(detectionResult);
      } catch (error) {
        console.error('❌ Camera detection failed:', error);
        setError(`Detection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      } finally {
        setIsDetecting(false);
      }
    }, 'image/jpeg', 0.8);
  }, [detectionOptions]);

  const stopVideoMode = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsVideoMode(false);
  }, []);

  const getReliabilityColor = (reliability: string) => {
    switch (reliability) {
      case 'HIGH': return 'text-green-600 bg-green-50';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50';
      case 'LOW': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'OCR': return <Eye className="w-4 h-4" />;
      case 'TensorFlow': return <Brain className="w-4 h-4" />;
      case 'Barcode': return <Scan className="w-4 h-4" />;
      case 'GoogleVision': return <Zap className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Enhanced AI Medicine Detection
        </h2>
        <p className="text-gray-600">
          Advanced multi-modal AI system for accurate medicine identification
        </p>
      </div>

      {/* Detection Options */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">Detection Methods</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(detectionOptions).map(([key, value]) => (
            <label key={key} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => setDetectionOptions(prev => ({
                  ...prev,
                  [key]: e.target.checked
                }))}
                className="rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="text-sm font-medium">
                {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Upload/Camera Controls */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isDetecting}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Upload className="w-5 h-5" />
            Upload Image
          </button>
          
          <button
            onClick={isVideoMode ? stopVideoMode : startVideoMode}
            disabled={isDetecting}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Camera className="w-5 h-5" />
            {isVideoMode ? 'Stop Camera' : 'Use Camera'}
          </button>

          {isVideoMode && (
            <button
              onClick={captureFromVideo}
              disabled={isDetecting}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <CheckCircle className="w-5 h-5" />
              Capture
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Video Preview */}
      {isVideoMode && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full max-w-md mx-auto rounded-lg"
          />
        </div>
      )}

      {/* Selected Image */}
      {selectedImage && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Selected Image</h3>
          <img
            src={selectedImage}
            alt="Selected medicine"
            className="w-full max-w-md mx-auto rounded-lg shadow-sm"
          />
        </div>
      )}

      {/* Detection Progress */}
      {isDetecting && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
            <span className="text-lg font-medium">Analyzing medicine...</span>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Eye className="w-4 h-4" />
              <span>Extracting text with OCR...</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Brain className="w-4 h-4" />
              <span>Running neural network analysis...</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Scan className="w-4 h-4" />
              <span>Scanning for barcodes/QR codes...</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Zap className="w-4 h-4" />
              <span>Processing with Google Vision...</span>
            </div>
          </div>
        </div>
      )}

      {/* Detection Results */}
      {result && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Detection Results</h3>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getReliabilityColor(result.reliability)}`}>
              {result.reliability} Confidence
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name</label>
                <div className="text-lg font-semibold text-gray-900">{result.name}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                <div className="text-gray-900">{result.dosage}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <div className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                  {result.category}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Manufacturer</label>
                <div className="text-gray-900">{result.manufacturer}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Batch Number</label>
                <div className="text-gray-900">{result.batchNumber}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                <div className="text-gray-900">{result.expiryDate}</div>
              </div>
            </div>

            {/* Detailed Information */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Active Ingredient</label>
                <div className="text-gray-900">{result.activeIngredient}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <div className="text-gray-700 text-sm">{result.description}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                <div className="text-gray-700 text-sm">{result.instructions}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Side Effects</label>
                <div className="space-y-1">
                  {result.sideEffects.map((effect, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <AlertCircle className="w-3 h-3 text-yellow-500" />
                      <span className="text-sm text-gray-700">{effect}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Detection Methods Used */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Detection Methods Used</h4>
            <div className="flex flex-wrap gap-2">
              {result.detectionMethods.map((method, index) => (
                <div key={index} className="flex items-center space-x-1 px-3 py-1 bg-gray-100 rounded-full text-sm">
                  {getMethodIcon(method)}
                  <span>{method}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Confidence Score */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>Overall Confidence</span>
              <span>{Math.round(result.confidence * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-teal-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${result.confidence * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};