import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LocationService, LocationPoint, NearbyMedicine } from '../services/locationService';
import { LocationPermissionHelper } from './LocationPermissionHelper';
import { LocationTroubleshoot } from './LocationTroubleshoot';
import { MapPin, Navigation, Loader2, Search, Clock, User, HelpCircle } from 'lucide-react';

export function TabletFinder() {
  const { user } = useAuth();
  const [userLocation, setUserLocation] = useState<LocationPoint | null>(null);
  const [nearbyTablets, setNearbyTablets] = useState<NearbyMedicine[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [radius, setRadius] = useState(10);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [showTroubleshooting, setShowTroubleshooting] = useState(false);

  useEffect(() => {
    // Don't auto-request location on component mount
    // Let user explicitly enable it
  }, []);

  const getUserLocation = async () => {
    setLocationLoading(true);
    
    if (!navigator.geolocation) {
      setLocationLoading(false);
      alert('Geolocation is not supported by this browser');
      return;
    }

    try {
      // Check permission first
      const permission = await navigator.permissions.query({name: 'geolocation'});
      
      if (permission.state === 'denied') {
        setLocationLoading(false);
        alert('Location access is blocked. Please enable it in your browser settings.');
        return;
      }

      const options = {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 300000 // 5 minutes
      };

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          setUserLocation(location);
          if (user?.id) {
            LocationService.updateUserLocation(user.id, location);
          }
          setLocationLoading(false);
          searchNearbyTablets(location);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLocationLoading(false);
          
          let errorMessage = 'Unable to get your location. ';
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += 'Please allow location access and try again.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += 'Location information is unavailable.';
              break;
            case error.TIMEOUT:
              errorMessage += 'Location request timed out. Please try again.';
              break;
            default:
              errorMessage += 'An unknown error occurred.';
              break;
          }
          alert(errorMessage);
        },
        options
      );
    } catch (error) {
      console.error('Permission check failed:', error);
      setLocationLoading(false);
      // Fallback to direct geolocation call
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          setUserLocation(location);
          if (user?.id) {
            LocationService.updateUserLocation(user.id, location);
          }
          setLocationLoading(false);
          searchNearbyTablets(location);
        },
        (error) => {
          console.error('Fallback geolocation error:', error);
          setLocationLoading(false);
          alert('Please enable location access to find nearby tablets');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    }
  };

  const searchNearbyTablets = async (location?: LocationPoint) => {
    const searchLocation = location || userLocation;
    if (!searchLocation) {
      alert('Please enable location access first');
      return;
    }

    setLoading(true);
    try {
      const tablets = await LocationService.findNearbyMedicines(
        searchLocation,
        radius,
        searchTerm || 'tablet'
      );
      setNearbyTablets(tablets);
    } catch (error) {
      console.error('Error finding nearby tablets:', error);
      alert('Error finding nearby tablets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const openDirections = (tablet: NearbyMedicine) => {
    if (!userLocation) return;
    
    const directionsUrl = LocationService.generateDirectionsUrl(
      userLocation.latitude,
      userLocation.longitude,
      tablet.latitude,
      tablet.longitude
    );
    window.open(directionsUrl, '_blank');
  };

  const openLocation = (tablet: NearbyMedicine) => {
    const mapsUrl = LocationService.generateMapsUrl(
      tablet.latitude,
      tablet.longitude,
      `${tablet.medicine_name} - ${tablet.donor_name}`
    );
    window.open(mapsUrl, '_blank');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-lg p-4 sm:p-6">
        <h2 className="text-xl sm:text-2xl font-bold mb-2">🏥 Find Nearby Tablets</h2>
        <p className="opacity-90 text-sm sm:text-base">
          Locate tablets available for pickup or delivery in your area
        </p>
      </div>

      {/* Search Controls */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search tablet name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 sm:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base sm:text-sm"
            />
          </div>
          
          <div>
            <select
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full px-4 py-3 sm:py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base sm:text-sm"
            >
              <option value={5}>Within 5km</option>
              <option value={10}>Within 10km</option>
              <option value={20}>Within 20km</option>
              <option value={50}>Within 50km</option>
            </select>
          </div>
          
          <button
            onClick={() => searchNearbyTablets()}
            disabled={loading || !userLocation}
            className="flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 min-h-[44px] text-sm sm:text-base"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Searching...
              </>
            ) : (
              <>
                <Search size={20} />
                Search Tablets
              </>
            )}
          </button>
        </div>

        {!userLocation && (
          <div className="space-y-4">
            <LocationPermissionHelper 
              onLocationEnabled={(location) => {
                setUserLocation(location);
                if (user?.id) {
                  LocationService.updateUserLocation(user.id, location);
                }
                searchNearbyTablets(location);
              }}
            />
            
            <div className="text-center">
              <button
                onClick={() => setShowTroubleshooting(!showTroubleshooting)}
                className="flex items-center gap-2 mx-auto px-4 py-3 sm:py-2 text-gray-600 hover:text-gray-800 transition-colors min-h-[44px] text-sm sm:text-base"
              >
                <HelpCircle size={16} />
                {showTroubleshooting ? 'Hide' : 'Show'} Troubleshooting Guide
              </button>
            </div>
            
            {showTroubleshooting && <LocationTroubleshoot />}
          </div>
        )}
      </div>

      {/* Results */}
      {nearbyTablets.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
              📍 {nearbyTablets.length} Tablet(s) Found Nearby
            </h3>
            <span className="text-sm text-gray-600">
              Within {radius}km of your location
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyTablets.map((tablet) => (
              <div
                key={tablet.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow medicine-card"
              >
                <div className="flex items-start justify-between mb-3">
                  <h4 className="font-semibold text-gray-900 text-sm">
                    {tablet.medicine_name}
                  </h4>
                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                    {tablet.distance}km
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <User size={14} />
                    <span>{tablet.donor_name}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="font-medium">{tablet.quantity}</span>
                    <span>tablets available</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock size={14} />
                    <span>Expires: {new Date(tablet.expiry_date).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    onClick={() => openLocation(tablet)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-3 sm:py-2 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200 transition-colors min-h-[44px]"
                  >
                    <MapPin size={14} />
                    View
                  </button>
                  
                  <button
                    onClick={() => openDirections(tablet)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-3 sm:py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 transition-colors min-h-[44px]"
                  >
                    <Navigation size={14} />
                    Directions
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {nearbyTablets.length === 0 && !loading && userLocation && (
        <div className="bg-white rounded-lg border border-gray-200 p-8 sm:p-12 text-center">
          <MapPin className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
            No tablets found nearby
          </h3>
          <p className="text-sm sm:text-base text-gray-600 mb-4">
            Try expanding your search radius or check back later
          </p>
          <button
            onClick={() => setRadius(radius < 50 ? radius * 2 : 50)}
            className="px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors min-h-[44px] text-sm sm:text-base"
          >
            Expand Search to {radius < 50 ? radius * 2 : 50}km
          </button>
        </div>
      )}


    </div>
  );
}