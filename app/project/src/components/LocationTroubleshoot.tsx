import { AlertTriangle, Smartphone, Wifi, Settings, RefreshCw } from 'lucide-react';

export function LocationTroubleshoot() {
  const troubleshootingSteps = [
    {
      icon: <Settings className="text-blue-600" size={20} />,
      title: "Check Browser Settings",
      description: "Ensure location services are enabled in your browser",
      steps: [
        "Click the location icon in your address bar",
        "Select 'Allow' for location access",
        "Refresh the page"
      ]
    },
    {
      icon: <Smartphone className="text-green-600" size={20} />,
      title: "Device Location Services",
      description: "Make sure your device's GPS is turned on",
      steps: [
        "Check your device's location/GPS settings",
        "Ensure location services are enabled",
        "Try moving to an area with better GPS signal"
      ]
    },
    {
      icon: <Wifi className="text-purple-600" size={20} />,
      title: "Network Connection",
      description: "A stable internet connection helps with location accuracy",
      steps: [
        "Check your internet connection",
        "Try switching between WiFi and mobile data",
        "Ensure you're not using a VPN that blocks location"
      ]
    },
    {
      icon: <RefreshCw className="text-orange-600" size={20} />,
      title: "Browser Issues",
      description: "Sometimes a browser restart can fix location problems",
      steps: [
        "Close and reopen your browser",
        "Clear browser cache and cookies",
        "Try using a different browser (Chrome, Firefox, Safari)"
      ]
    }
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <AlertTriangle className="text-amber-600" size={24} />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Location Not Working?</h3>
          <p className="text-sm text-gray-600">Try these troubleshooting steps</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {troubleshootingSteps.map((step, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              {step.icon}
              <div>
                <h4 className="font-semibold text-gray-900">{step.title}</h4>
                <p className="text-sm text-gray-600">{step.description}</p>
              </div>
            </div>
            
            <ol className="text-sm text-gray-700 space-y-1">
              {step.steps.map((stepText, stepIndex) => (
                <li key={stepIndex} className="flex items-start gap-2">
                  <span className="text-gray-400 font-medium">{stepIndex + 1}.</span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">Still having issues?</h4>
        <p className="text-sm text-blue-800 mb-3">
          If location services still aren't working, you can manually search for medicines by area or contact our support team.
        </p>
        <div className="flex gap-2">
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            Refresh Page
          </button>
          <button 
            onClick={() => window.open('mailto:support@medguardians.com', '_blank')}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
          >
            Contact Support
          </button>
        </div>
      </div>
    </div>
  );
}