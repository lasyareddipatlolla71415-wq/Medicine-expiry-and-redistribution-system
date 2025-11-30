

export interface LocationPoint {
  latitude: number;
  longitude: number;
}

export interface NearbyMedicine {
  id: string;
  medicine_name: string;
  quantity: number;
  expiry_date: string;
  donor_name: string;
  distance: number;
  latitude: number;
  longitude: number;
}

export interface NearbyUser {
  id: string;
  full_name: string;
  user_type: string;
  distance: number;
  latitude: number;
  longitude: number;
}

// Calculate distance between two points using Haversine formula
export function calculateDistance(point1: LocationPoint, point2: LocationPoint): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRadians(point2.latitude - point1.latitude);
  const dLon = toRadians(point2.longitude - point1.longitude);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(point1.latitude)) * Math.cos(toRadians(point2.latitude)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export class LocationService {
  static async findNearbyMedicines(
    userLocation: LocationPoint,
    radiusKm: number = 10,
    medicineName?: string
  ): Promise<NearbyMedicine[]> {
    return [
      {
        id: '1',
        medicine_name: 'Paracetamol',
        quantity: 50,
        expiry_date: '2024-12-31',
        donor_name: 'John Doe',
        distance: 2.5,
        latitude: userLocation.latitude + 0.01,
        longitude: userLocation.longitude + 0.01
      }
    ];
  }

  static async findNearbyUsers(
    userLocation: LocationPoint,
    radiusKm: number = 10,
    userType?: string
  ): Promise<NearbyUser[]> {
    return [
      {
        id: '1',
        full_name: 'Jane Smith',
        user_type: 'donor',
        distance: 1.2,
        latitude: userLocation.latitude + 0.005,
        longitude: userLocation.longitude + 0.005
      }
    ];
  }

  static async updateUserLocation(userId: string, location: LocationPoint): Promise<boolean> {
    console.log('Mock location update:', userId, location);
    return true;
  }

  static generateMapsUrl(latitude: number, longitude: number, label?: string): string {
    const coords = `${latitude},${longitude}`;
    const labelParam = label ? `&query=${encodeURIComponent(label)}` : '';
    return `https://www.google.com/maps?q=${coords}${labelParam}`;
  }

  static generateDirectionsUrl(
    fromLat: number,
    fromLng: number,
    toLat: number,
    toLng: number
  ): string {
    return `https://www.google.com/maps/dir/${fromLat},${fromLng}/${toLat},${toLng}`;
  }
}