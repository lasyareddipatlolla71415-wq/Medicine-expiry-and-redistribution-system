import { useState, useEffect } from 'react';
import { MapPin, AlertCircle, CheckCircle, Settings } from 'lucide-react';

interface LocationPermissionHelperProps {
  onLocationEnabled?: (location: { latitude: number; longitude: number }) => void;
}

export function LocationPermissionHelper({ onLocationEnabled }: LocationPermissionHelperProps) {
  const [permissionState, setPermissionState] = useState<'unknown' | 'granted' | 'denied' | 'prompt'>('unknown');
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    checkPermissionStatus();
  }, []);

  const checkPermissionStatus = async () => {
    if (!navigator.geolocation) {
      setPermissionState('denied');
      return;
    }

    try {
      const permission = await navigator.permissions.query({ name: 'geolocation' });
      setPermissionState(permission.state);
      
      permission.addEventListener('change', () => {
        setPermissionState(permission.state);
      });
    } catch (error) {
      console.warn('Permission API not supported');
      setPermissionState('unknown');
    }
  };

  const requestLocation = async () => {
    setIsChecking(true);
    
    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 300000
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsChecking(false);
        setPermissionState('granted');
        onLocationEnabled?.({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        setIsChecking(false);
        if (error.code === error.PERMISSION_DENIED) {
          setPermissionState('denied');
        }
      },
      options
    );
  };

  const getStatusIcon = () => {
    switch (permissionState) {
      case 'granted':
        return <CheckCircle className="text-green-600" size={24} />;
      case 'denied':
        return <AlertCircle className="text-red-600" size={24} />;
      default:
        return <MapPin className="text-blue-600" size={24} />;
    }
  };

  const getStatusMessage = () => {
    switch (permissionState) {
      case 'granted':
        return {
          title: 'Location Access Enabled',
          message: 'Great! We can now find medicines near you.',
          color: 'green'
        };
      case 'denied':
        return {
          title: 'Location Access Blocked',
          message: 'Please enable location access in your browser settings to find nearby medicines.',
          color: 'red'
        };
      case 'prompt':
        return {
          title: 'Location Permission Required',
          message: 'Click below to allow location access and find medicines near you.',
          color: 'blue'
        };
      default:
        return {
          title: 'Enable Location Services',
          message: 'Allow location access to find medicines available near you.',
          color: 'blue'
        };
    }
  };

  const status = getStatusMessage();

  if (permissionState === 'granted') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
        {getStatusIcon()}
        <div>
          <h3 className="font-semibold text-green-900">{status.title}</h3>
          <p className="text-sm text-green-700">{status.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-${status.color}-50 border border-${status.color}-200 rounded-lg p-6`}>
      <div className="flex items-start gap-4">
        {getStatusIcon()}
        <div className="flex-1">
          <h3 className={`font-semibold text-${status.color}-900 mb-2`}>{status.title}</h3>
          <p className={`text-sm text-${status.color}-700 mb-4`}>{status.message}</p>
          
          {permissionState === 'denied' ? (
            <div className={`bg-${status.color}-100 rounded-lg p-4 mb-4`}>
              <h4 className={`font-medium text-${status.color}-900 mb-2`}>How to enable location access:</h4>
              <ol className={`text-sm text-${status.color}-800 space-y-1`}>
                <li>1. Click the location icon in your browser's address bar</li>
                <li>2. Select "Allow" for location access</li>
                <li>3. Refresh this page</li>
              </ol>
            </div>
          ) : (
            <button
              onClick={requestLocation}
              disabled={isChecking}
              className={`flex items-center gap-2 px-4 py-2 bg-${status.color}-600 text-white rounded-lg hover:bg-${status.color}-700 transition-colors disabled:opacity-50`}
            >
              {isChecking ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Requesting Access...
                </>
              ) : (
                <>
                  <MapPin size={16} />
                  Enable Location Access
                </>
              )}
            </button>
          )}
          
          {permissionState === 'denied' && (
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors mt-2"
            >
              <Settings size={16} />
              Refresh Page
            </button>
          )}
        </div>
      </div>
      
      <div className={`mt-4 pt-4 border-t border-${status.color}-200`}>
        <h4 className={`font-medium text-${status.color}-900 mb-2`}>Why we need location access:</h4>
        <ul className={`text-sm text-${status.color}-700 space-y-1`}>
          <li>• Find medicines closest to you</li>
          <li>• Calculate accurate distances</li>
          <li>• Provide directions to donors</li>
          <li>• Show nearby recycling centers</li>
        </ul>
        <p className={`text-xs text-${status.color}-600 mt-2`}>
          Your location is only used for finding nearby resources and is not stored permanently.
        </p>
      </div>
    </div>
  );
}