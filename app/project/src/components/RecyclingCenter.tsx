import { useState } from 'react';
import { Package, MapPin, Recycle, Info, CheckCircle } from 'lucide-react';

export function RecyclingCenter() {
  const [centers] = useState([
    {
      id: 1,
      name: 'City Medical Waste Center',
      address: '123 Industrial Ave, City',
      distance: '2.3 km',
      phone: '+1-555-0123',
      hours: 'Mon-Fri: 8AM-6PM',
      accepts: ['Expired medicines', 'Empty bottles', 'Syringes']
    },
    {
      id: 2,
      name: 'Green Pharmacy Disposal',
      address: '456 Green St, City',
      distance: '4.1 km',
      phone: '+1-555-0456',
      hours: 'Mon-Sat: 9AM-5PM',
      accepts: ['All medicines', 'Medical devices', 'Packaging']
    }
  ]);

  return (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Recycle className="text-green-600 mt-0.5" size={20} />
          <div>
            <h3 className="font-semibold text-green-900 mb-1">Medicine Recycling Centers</h3>
            <p className="text-sm text-green-700">
              Safely dispose of expired or unused medicines at certified recycling centers near you.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="text-blue-600 mt-0.5" size={20} />
          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Important Guidelines</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Remove personal information from medicine labels</li>
              <li>• Keep medicines in original containers when possible</li>
              <li>• Do not flush medicines down the toilet</li>
              <li>• Separate different types of medicines</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {centers.map((center) => (
          <div key={center.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Package className="text-green-600" size={20} />
                  <h3 className="text-lg font-semibold text-gray-900">{center.name}</h3>
                </div>
                
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    <span>{center.address} • {center.distance} away</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>📞 {center.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>🕒 {center.hours}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-900 mb-2">Accepts:</h4>
              <div className="flex flex-wrap gap-2">
                {center.accepts.map((item, index) => (
                  <span key={index} className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                    <CheckCircle size={12} />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors">
                Get Directions
              </button>
              <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors">
                Call Center
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}