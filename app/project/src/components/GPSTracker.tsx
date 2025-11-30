import { useState, useEffect } from 'react';
import { MapPin, Navigation, AlertCircle } from 'lucide-react';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export function GPSTracker() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  const startTracking = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    try {
      // Check permission first
      const permission = await navigator.permissions.query({name: 'geolocation'});
      
      if (permission.state === 'denied') {
        setError('Location access is blocked. Please enable it in your browser settings.');
        return;
      }
    } catch (permError) {
      console.warn('Permission check not supported, proceeding with geolocation');
    }

    setIsTracking(true);
    setError(null);

    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 300000 // 5 minutes
    };

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const locationData: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };
        setLocation(locationData);
        updateLocationInDatabase(locationData);
        setError(null); // Clear any previous errors
      },
      (error) => {
        let errorMessage = 'Location tracking failed: ';
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Permission denied. Please allow location access.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Position unavailable. Check your GPS/network.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Request timed out. Please try again.';
            break;
          default:
            errorMessage += error.message;
            break;
        }
        setError(errorMessage);
        setIsTracking(false);
      },
      options
    );

    setWatchId(id);
  };

  const stopTracking = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
  };

  const updateLocationInDatabase = async (locationData: LocationData) => {
    // Mock database update
    console.log('Location updated:', locationData);
  };

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      return;
    }

    try {
      // Check permission first
      const permission = await navigator.permissions.query({name: 'geolocation'});
      
      if (permission.state === 'denied') {
        setError('Location access is blocked. Please enable it in your browser settings.');
        return;
      }
    } catch (permError) {
      console.warn('Permission check not supported, proceeding with geolocation');
    }

    setError(null);
    
    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 300000 // 5 minutes
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };
        setLocation(locationData);
        updateLocationInDatabase(locationData);
        setError(null); // Clear any previous errors
      },
      (error) => {
        let errorMessage = 'Unable to get location: ';
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMessage += 'Permission denied. Please allow location access.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += 'Position unavailable. Check your GPS/network.';
            break;
          case error.TIMEOUT:
            errorMessage += 'Request timed out. Please try again.';
            break;
          default:
            errorMessage += error.message;
            break;
        }
        setError(errorMessage);
      },
      options
    );
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <MapPin className="text-blue-600" size={20} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">GPS Tracking</h3>
          <p className="text-sm text-gray-600">Track your location for better service</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
          <AlertCircle className="text-red-600" size={16} />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex gap-2">
          <button
            onClick={getCurrentLocation}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Navigation size={16} />
            Get Current Location
          </button>

          {!isTracking ? (
            <button
              onClick={startTracking}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <MapPin size={16} />
              Start Tracking
            </button>
          ) : (
            <button
              onClick={stopTracking}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <MapPin size={16} />
              Stop Tracking
            </button>
          )}
        </div>

        {location && (
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Current Location</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium">Latitude:</span> {location.latitude.toFixed(6)}</p>
              <p><span className="font-medium">Longitude:</span> {location.longitude.toFixed(6)}</p>
              <p><span className="font-medium">Accuracy:</span> ±{Math.round(location.accuracy)}m</p>
              <p><span className="font-medium">Last Updated:</span> {new Date(location.timestamp).toLocaleString()}</p>
            </div>
            
            <div className="mt-3 pt-3 border-t border-gray-200">
              <a
                href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                View on Google Maps →
              </a>
            </div>
          </div>
        )}

        {isTracking && (
          <div className="flex items-center gap-2 text-green-600">
            <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Location tracking active</span>
          </div>
        )}
      </div>
    </div>
  );
}