import React, { useState, useEffect } from 'react';
import { Brain, Activity, Zap, Database, CheckCircle, AlertCircle } from 'lucide-react';
import { TensorFlowMedicineModel } from '../services/tensorflowMedicineModel';
import { TENSORFLOW_CONFIG } from '../services/tensorflowConfig';

interface TensorFlowStatusProps {
  className?: string;
}

interface ModelStats {
  isInitialized: boolean;
  modelSize: string;
  backend: string;
  memoryUsage: string;
  predictionsCount: number;
  accuracy: number;
  lastPrediction: string;
}

export const TensorFlowStatus: React.FC<TensorFlowStatusProps> = ({ className = '' }) => {
  const [stats, setStats] = useState<ModelStats>({
    isInitialized: false,
    modelSize: 'Unknown',
    backend: 'Unknown',
    memoryUsage: '0 MB',
    predictionsCount: 0,
    accuracy: 0,
    lastPrediction: 'None'
  });
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const updateStats = async () => {
      try {
        // Get TensorFlow backend info
        const backend = (window as any).tf?.getBackend() || 'Unknown';
        const memoryInfo = (window as any).tf?.memory?.() || { numBytes: 0 };
        const memoryMB = (memoryInfo.numBytes / (1024 * 1024)).toFixed(1);

        setStats(prev => ({
          ...prev,
          backend,
          memoryUsage: `${memoryMB} MB`,
          isInitialized: true // Assume initialized if we can get backend info
        }));
      } catch (error) {
        console.error('Failed to get TensorFlow stats:', error);
      }
    };

    updateStats();
    const interval = setInterval(updateStats, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = () => {
    if (!stats.isInitialized) return 'text-red-500';
    if (stats.accuracy > 0.8) return 'text-green-500';
    if (stats.accuracy > 0.6) return 'text-yellow-500';
    return 'text-orange-500';
  };

  const getStatusIcon = () => {
    if (!stats.isInitialized) return <AlertCircle className="w-4 h-4" />;
    return <CheckCircle className="w-4 h-4" />;
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      {/* Header */}
      <div 
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Brain className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">TensorFlow AI Module</h3>
              <div className="flex items-center space-x-2 text-sm">
                {getStatusIcon()}
                <span className={getStatusColor()}>
                  {stats.isInitialized ? 'Active' : 'Initializing...'}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-gray-900">
              {stats.predictionsCount} predictions
            </div>
            <div className="text-xs text-gray-500">
              {(stats.accuracy * 100).toFixed(1)}% accuracy
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="border-t border-gray-200 p-4 space-y-4">
          {/* Performance Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Performance</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Backend:</span>
                  <span className="font-medium">{stats.backend}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Memory:</span>
                  <span className="font-medium">{stats.memoryUsage}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Model Size:</span>
                  <span className="font-medium">{stats.modelSize}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium">Model Info</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Classes:</span>
                  <span className="font-medium">20</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Architecture:</span>
                  <span className="font-medium">CNN</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Input Size:</span>
                  <span className="font-medium">224×224</span>
                </div>
              </div>
            </div>
          </div>

          {/* Configuration */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-medium">Configuration</span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Confidence Threshold:</span>
                <span className="font-medium">{(TENSORFLOW_CONFIG.PREDICTION.CONFIDENCE_THRESHOLD * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Batch Size:</span>
                <span className="font-medium">{TENSORFLOW_CONFIG.MODEL.BATCH_SIZE}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Learning Rate:</span>
                <span className="font-medium">{TENSORFLOW_CONFIG.MODEL.LEARNING_RATE}</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          {stats.lastPrediction !== 'None' && (
            <div className="space-y-2">
              <span className="text-sm font-medium text-gray-900">Last Prediction:</span>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-sm">
                  <span className="font-medium">{stats.lastPrediction}</span>
                  <span className="text-gray-500 ml-2">• Just now</span>
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex space-x-2 pt-2 border-t border-gray-100">
            <button 
              className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors"
              onClick={() => {
                // Trigger model warm-up
                console.log('Warming up TensorFlow model...');
              }}
            >
              Warm Up Model
            </button>
            <button 
              className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
              onClick={() => {
                // Clear memory
                if ((window as any).tf?.disposeVariables) {
                  (window as any).tf.disposeVariables();
                  console.log('TensorFlow memory cleared');
                }
              }}
            >
              Clear Memory
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TensorFlowStatus;