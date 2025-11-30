import math
import random
import string
import datetime

class Location:
    def __init__(self, name, lat, lng, type, address):
        self.name = name
        self.lat = lat
        self.lng = lng
        self.type = type  # 'ngo' or 'medical_store'
        self.address = address

class TabletDonation:
    def __init__(self):
        # Sample locations with available tablets
        self.locations = [
            Location("Care NGO", 28.6139, 77.2090, "ngo", "Delhi"),
            Location("Health First Medical", 28.6129, 77.2295, "medical_store", "CP Delhi"),
            Location("Hope Foundation", 28.5355, 77.3910, "ngo", "Noida"),
            Location("MedPlus Store", 28.5244, 77.1855, "medical_store", "Gurgaon")
        ]
        
        # Available tablets at each location
        self.available_tablets = {
            "Care NGO": [{"medicine": "Paracetamol", "quantity": 50, "donor": "ABC12345"}],
            "Health First Medical": [{"medicine": "Vitamin D", "quantity": 30, "donor": "XYZ67890"}],
            "Hope Foundation": [{"medicine": "Aspirin", "quantity": 25, "donor": "DEF33333"}],
            "MedPlus Store": []
        }
    
    def calculate_distance(self, lat1, lng1, lat2, lng2):
        # Haversine formula for accurate distance
        R = 6371  # Earth radius in km
        dlat = math.radians(lat2 - lat1)
        dlng = math.radians(lng2 - lng1)
        a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
        return R * c
    
    def find_nearby_tablets(self, user_lat, user_lng, max_distance=50):
        nearby_with_tablets = []
        for loc in self.locations:
            distance = self.calculate_distance(user_lat, user_lng, loc.lat, loc.lng)
            tablets = self.available_tablets.get(loc.name, [])
            
            if distance <= max_distance and tablets:
                nearby_with_tablets.append((loc, distance, tablets))
        
        # Sort by distance
        nearby_with_tablets.sort(key=lambda x: x[1])
        return nearby_with_tablets
    
    def find_nearest_locations(self, user_lat, user_lng, max_distance=50):
        nearby = []
        for loc in self.locations:
            distance = self.calculate_distance(user_lat, user_lng, loc.lat, loc.lng)
            if distance <= max_distance:
                nearby.append((loc, distance))
        
        nearby.sort(key=lambda x: x[1])
        return nearby
    
    def generate_tracking_id(self):
        return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
    
    def donate_tablet(self, tablet_info, user_lat, user_lng):
        nearest_locations = self.find_nearest_locations(user_lat, user_lng)
        
        if not nearest_locations:
            return "No nearby NGOs or medical stores found"
        
        nearest_loc, distance = nearest_locations[0]
        tracking_id = self.generate_tracking_id()
        
        # Determine delivery method
        if distance <= 5:  # Within 5km - person can deliver
            delivery_method = "self_delivery"
            message = f"You can deliver directly to {nearest_loc.name}"
        else:  # Far distance - use delivery boy
            delivery_method = "delivery_service"
            message = f"Delivery boy will pick up and deliver to {nearest_loc.name}"
        
        donation_record = {
            'tracking_id': tracking_id,
            'tablet': tablet_info,
            'destination': nearest_loc.name,
            'address': nearest_loc.address,
            'distance': f"{distance:.1f} km",
            'delivery_method': delivery_method,
            'status': 'donated',
            'current_location': f"{nearest_loc.name} - {nearest_loc.address}",
            'timestamp': datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
        }
        
        return {
            'message': message,
            'tracking_id': tracking_id,
            'donation_details': donation_record,
            'nearby_locations': [(loc.name, loc.type, f"{dist:.1f}km") for loc, dist in nearest_locations[:3]]
        }

    def search_available_tablets(self, user_lat, user_lng, medicine_needed=None):
        nearby_tablets = self.find_nearby_tablets(user_lat, user_lng)
        
        if not nearby_tablets:
            return "No tablets available nearby"
        
        results = []
        for loc, distance, tablets in nearby_tablets:
            for tablet in tablets:
                if not medicine_needed or tablet['medicine'].lower() == medicine_needed.lower():
                    results.append({
                        'location': loc.name,
                        'address': loc.address,
                        'distance': f"{distance:.1f} km",
                        'medicine': tablet['medicine'],
                        'quantity': tablet['quantity'],
                        'type': loc.type
                    })
        
        return results if results else "No matching tablets found nearby"

# Usage example
def main():
    system = TabletDonation()
    
    # Example 1: Find available tablets nearby
    user_location = (28.6139, 77.2090)  # Delhi coordinates
    
    print("=== NEARBY AVAILABLE TABLETS ===")
    available = system.search_available_tablets(user_location[0], user_location[1])
    
    if isinstance(available, list):
        for tablet in available:
            print(f"📍 {tablet['location']} ({tablet['type']})")
            print(f"   Medicine: {tablet['medicine']} - Qty: {tablet['quantity']}")
            print(f"   Distance: {tablet['distance']} - Address: {tablet['address']}\n")
    else:
        print(available)
    
    # Example 2: Search for specific medicine
    print("=== SEARCHING FOR PARACETAMOL ===")
    paracetamol = system.search_available_tablets(user_location[0], user_location[1], "Paracetamol")
    
    if isinstance(paracetamol, list):
        for tablet in paracetamol:
            print(f"Found at: {tablet['location']} - {tablet['distance']} away")
    else:
        print(paracetamol)

if __name__ == "__main__":
    main()