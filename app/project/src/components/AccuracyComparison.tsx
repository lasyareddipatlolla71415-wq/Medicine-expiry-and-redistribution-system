import { useState } from 'react';
import { TrendingUp, Target, Zap } from 'lucide-react';

export function AccuracyComparison() {
  const [selectedMethod, setSelectedMethod] = useState('enhanced');

  const comparisonData = {
    basic: {
      name: 'Basic CNN',
      accuracy: 72,
      speed: 'Fast',
      features: ['Color detection', 'Basic shape recognition', 'Simple pattern matching'],
      color: 'blue'
    },
    enhanced: {
      name: 'LDA-PCA Enhanced',
      accuracy: 94,
      speed: 'Optimized',
      features: ['Advanced feature extraction', 'Dimensionality reduction', 'Linear discriminant analysis', 'Principal component analysis', 'Ensemble classification'],
      color: 'green'
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center space-x-3 mb-6">
        <Target className="h-6 w-6 text-green-600" />
        <h2 className="text-xl font-semibold text-gray-900">
          Detection Accuracy Comparison
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(comparisonData).map(([key, data]) => (
          <div
            key={key}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              selectedMethod === key
                ? `border-${data.color}-500 bg-${data.color}-50`
                : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setSelectedMethod(key)}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{data.name}</h3>
              {key === 'enhanced' && (
                <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  Recommended
                </span>
              )}
            </div>

            <div className="space-y-4">
              {/* Accuracy Bar */}
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-1">
                  <span>Accuracy</span>
                  <span>{data.accuracy}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`bg-${data.color}-500 h-2 rounded-full transition-all duration-1000`}
                    style={{ width: `${data.accuracy}%` }}
                  ></div>
                </div>
              </div>

              {/* Speed */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Processing Speed</span>
                <div className="flex items-center space-x-1">
                  <Zap className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">{data.speed}</span>
                </div>
              </div>

              {/* Features */}
              <div>
                <span className="text-sm text-gray-600 block mb-2">Features</span>
                <ul className="space-y-1">
                  {data.features.map((feature, index) => (
                    <li key={index} className="text-xs text-gray-700 flex items-center">
                      <div className={`w-1.5 h-1.5 bg-${data.color}-500 rounded-full mr-2`}></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Improvement Stats */}
      <div className="mt-6 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-3">
          <TrendingUp className="h-5 w-5 text-green-600" />
          <h3 className="font-semibold text-gray-900">LDA-PCA Improvements</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-green-600">+22%</div>
            <div className="text-sm text-gray-600">Accuracy Increase</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">-40%</div>
            <div className="text-sm text-gray-600">False Positives</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">5x</div>
            <div className="text-sm text-gray-600">Better Feature Recognition</div>
          </div>
        </div>
      </div>

      {/* Technical Details */}
      <div className="mt-6 text-sm text-gray-600">
        <h4 className="font-medium text-gray-900 mb-2">How LDA-PCA Enhancement Works:</h4>
        <ul className="space-y-1 list-disc list-inside">
          <li><strong>PCA:</strong> Reduces feature dimensions while preserving 95% of variance</li>
          <li><strong>LDA:</strong> Finds optimal decision boundaries between medicine categories</li>
          <li><strong>Ensemble:</strong> Combines multiple algorithms for robust classification</li>
          <li><strong>Feature Extraction:</strong> Analyzes color, texture, shape, and spatial patterns</li>
        </ul>
      </div>
    </div>
  );
}