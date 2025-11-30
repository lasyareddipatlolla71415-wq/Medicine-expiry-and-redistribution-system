import datetime
import random
import string

class TabletTracker:
    def __init__(self):
        self.donations = {}  # tracking_id -> donation_info
        
    def generate_tracking_id(self):
        return ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
    
    def create_donation(self, tablet_info, destination_name, destination_address):
        tracking_id = self.generate_tracking_id()
        
        self.donations[tracking_id] = {
            'tablet': tablet_info,
            'destination': destination_name,
            'address': destination_address,
            'status': 'donated',
            'timestamp': datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
            'current_location': destination_address
        }
        
        return tracking_id
    
    def track_tablet(self, tracking_id):
        if tracking_id in self.donations:
            return self.donations[tracking_id]
        return None
    
    def get_all_donations(self):
        return self.donations

# Usage
tracker = TabletTracker()

# Example: Person donates tablet
tablet_info = {"medicine": "Paracetamol", "quantity": 50}
tracking_id = tracker.create_donation(tablet_info, "Care NGO", "Delhi Main Branch")

print(f"Donation successful! Tracking ID: {tracking_id}")
print(f"Your tablet location: {tracker.track_tablet(tracking_id)}")