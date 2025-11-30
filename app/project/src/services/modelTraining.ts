interface TrainingData {
  imageHash: string;
  medicineInfo: {
    name: string;
    dosage: string;
    manufacturer: string;
    category: string;
    activeIngredient: string;
  };
  verified: boolean;
}

export class ModelTrainingService {
  private static trainingData: Map<string, TrainingData> = new Map();
  
  static async trainModel(imageFile: File, correctInfo: any): Promise<void> {
    const imageHash = await this.createImageHash(imageFile);
    
    this.trainingData.set(imageHash, {
      imageHash,
      medicineInfo: correctInfo,
      verified: true
    });
    
    // Save to localStorage for persistence
    localStorage.setItem('medicineTrainingData', JSON.stringify(Array.from(this.trainingData.entries())));
  }
  
  static getTrainedResult(imageHash: string): TrainingData | null {
    return this.trainingData.get(imageHash) || null;
  }
  
  static loadTrainingData(): void {
    const saved = localStorage.getItem('medicineTrainingData');
    if (saved) {
      const entries = JSON.parse(saved);
      this.trainingData = new Map(entries);
    }
  }
  
  private static async createImageHash(imageFile: File): Promise<string> {
    const buffer = await imageFile.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}