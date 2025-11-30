import React, { useState } from 'react';
import { ImageAnalysisService } from '../services/imageAnalysis';
import { MedicineTrainingPanel } from './MedicineTrainingPanel';

export const TrainingPanel: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [medicineInfo, setMedicineInfo] = useState({
    name: '',
    dosage: '',
    manufacturer: '',
    category: 'diabetes',
    activeIngredient: ''
  });

  const handleTrain = async () => {
    if (!imageFile) return;
    
    await ImageAnalysisService.trainWithCorrectInfo(imageFile, medicineInfo);
    alert('Model trained successfully!');
    
    // Reset form
    setImageFile(null);
    setMedicineInfo({
      name: '',
      dosage: '',
      manufacturer: '',
      category: 'diabetes',
      activeIngredient: ''
    });
  };

  return (
    <div className="space-y-6">
      <MedicineTrainingPanel />
      
      <div className="p-4 border rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Basic Training (Legacy)</h3>
      
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
        className="mb-4 block w-full"
      />
      
      <div className="grid grid-cols-2 gap-4">
        <input
          placeholder="Medicine Name"
          value={medicineInfo.name}
          onChange={(e) => setMedicineInfo({...medicineInfo, name: e.target.value})}
          className="p-2 border rounded"
        />
        <input
          placeholder="Dosage"
          value={medicineInfo.dosage}
          onChange={(e) => setMedicineInfo({...medicineInfo, dosage: e.target.value})}
          className="p-2 border rounded"
        />
        <input
          placeholder="Manufacturer"
          value={medicineInfo.manufacturer}
          onChange={(e) => setMedicineInfo({...medicineInfo, manufacturer: e.target.value})}
          className="p-2 border rounded"
        />
        <select
          value={medicineInfo.category}
          onChange={(e) => setMedicineInfo({...medicineInfo, category: e.target.value})}
          className="p-2 border rounded"
        >
          <option value="diabetes">Diabetes</option>
          <option value="cardiovascular">Cardiovascular</option>
          <option value="pain-relief">Pain Relief</option>
          <option value="antibiotics">Antibiotics</option>
        </select>
        <input
          placeholder="Active Ingredient"
          value={medicineInfo.activeIngredient}
          onChange={(e) => setMedicineInfo({...medicineInfo, activeIngredient: e.target.value})}
          className="p-2 border rounded col-span-2"
        />
      </div>
      
      <button
        onClick={handleTrain}
        disabled={!imageFile || !medicineInfo.name}
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-300"
      >
        Train Model
      </button>
      </div>
    </div>
  );
};