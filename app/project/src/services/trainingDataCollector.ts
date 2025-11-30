export interface TrainingData {
  id: string;
  imageFile: File;
  imageUrl: string;
  label: string;
  category: string;
  metadata: {
    name: string;
    dosage: string;
    manufacturer: string;
    batchNumber: string;
    expiryDate: string;
    verified: boolean;
    confidence: number;
  };
  timestamp: number;
}

export interface TrainingStats {
  totalSamples: number;
  categoryCounts: { [category: string]: number };
  labelCounts: { [label: string]: number };
  verifiedSamples: number;
  lastUpdated: number;
}

export class TrainingDataCollector {
  private static readonly STORAGE_KEY = 'medicine_training_data';
  private static readonly STATS_KEY = 'training_stats';
  private static trainingData: TrainingData[] = [];
  private static isInitialized = false;

  static async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        this.trainingData = data.map((item: any) => ({
          ...item,
          imageFile: null // Files can't be stored in localStorage
        }));
      }
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize training data:', error);
      this.trainingData = [];
      this.isInitialized = true;
    }
  }

  static async addTrainingData(
    imageFile: File,
    label: string,
    category: string,
    metadata: Partial<TrainingData['metadata']> = {}
  ): Promise<string> {
    await this.initialize();

    const id = this.generateId();
    const imageUrl = URL.createObjectURL(imageFile);

    const trainingItem: TrainingData = {
      id,
      imageFile,
      imageUrl,
      label,
      category,
      metadata: {
        name: metadata.name || label,
        dosage: metadata.dosage || '',
        manufacturer: metadata.manufacturer || '',
        batchNumber: metadata.batchNumber || '',
        expiryDate: metadata.expiryDate || '',
        verified: metadata.verified || false,
        confidence: metadata.confidence || 0.5
      },
      timestamp: Date.now()
    };

    this.trainingData.push(trainingItem);
    await this.saveToStorage();
    this.updateStats();

    return id;
  }

  static async updateTrainingData(id: string, updates: Partial<TrainingData>): Promise<boolean> {
    await this.initialize();

    const index = this.trainingData.findIndex(item => item.id === id);
    if (index === -1) return false;

    this.trainingData[index] = { ...this.trainingData[index], ...updates };
    await this.saveToStorage();
    this.updateStats();

    return true;
  }

  static async verifyTrainingData(id: string, isCorrect: boolean, corrections?: Partial<TrainingData>): Promise<boolean> {
    await this.initialize();

    const index = this.trainingData.findIndex(item => item.id === id);
    if (index === -1) return false;

    if (isCorrect) {
      this.trainingData[index].metadata.verified = true;
      this.trainingData[index].metadata.confidence = Math.min(this.trainingData[index].metadata.confidence + 0.2, 1.0);
    } else if (corrections) {
      // Apply corrections
      this.trainingData[index] = { ...this.trainingData[index], ...corrections };
      this.trainingData[index].metadata.verified = true;
      this.trainingData[index].metadata.confidence = 0.9;
    }

    await this.saveToStorage();
    this.updateStats();

    return true;
  }

  static async getTrainingData(filters?: {
    category?: string;
    label?: string;
    verified?: boolean;
    minConfidence?: number;
  }): Promise<TrainingData[]> {
    await this.initialize();

    let filtered = [...this.trainingData];

    if (filters) {
      if (filters.category) {
        filtered = filtered.filter(item => item.category === filters.category);
      }
      if (filters.label) {
        filtered = filtered.filter(item => item.label === filters.label);
      }
      if (filters.verified !== undefined) {
        filtered = filtered.filter(item => item.metadata.verified === filters.verified);
      }
      if (filters.minConfidence !== undefined) {
        filtered = filtered.filter(item => item.metadata.confidence >= filters.minConfidence!);
      }
    }

    return filtered;
  }

  static async getTrainingStats(): Promise<TrainingStats> {
    await this.initialize();

    const stats: TrainingStats = {
      totalSamples: this.trainingData.length,
      categoryCounts: {},
      labelCounts: {},
      verifiedSamples: 0,
      lastUpdated: Date.now()
    };

    this.trainingData.forEach(item => {
      // Count categories
      stats.categoryCounts[item.category] = (stats.categoryCounts[item.category] || 0) + 1;
      
      // Count labels
      stats.labelCounts[item.label] = (stats.labelCounts[item.label] || 0) + 1;
      
      // Count verified samples
      if (item.metadata.verified) {
        stats.verifiedSamples++;
      }
    });

    return stats;
  }

  static async exportTrainingData(): Promise<Blob> {
    await this.initialize();

    const exportData = {
      version: '1.0',
      timestamp: Date.now(),
      data: this.trainingData.map(item => ({
        ...item,
        imageFile: null, // Can't export files directly
        imageUrl: null   // URLs are temporary
      }))
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    return new Blob([jsonString], { type: 'application/json' });
  }

  static async importTrainingData(file: File): Promise<number> {
    try {
      const text = await file.text();
      const importData = JSON.parse(text);
      
      if (!importData.data || !Array.isArray(importData.data)) {
        throw new Error('Invalid training data format');
      }

      await this.initialize();
      
      let importedCount = 0;
      for (const item of importData.data) {
        if (item.id && item.label && item.category) {
          // Check if item already exists
          const exists = this.trainingData.some(existing => existing.id === item.id);
          if (!exists) {
            this.trainingData.push({
              ...item,
              imageFile: null,
              imageUrl: null,
              timestamp: item.timestamp || Date.now()
            });
            importedCount++;
          }
        }
      }

      await this.saveToStorage();
      this.updateStats();

      return importedCount;
    } catch (error) {
      console.error('Failed to import training data:', error);
      throw error;
    }
  }

  static async clearTrainingData(category?: string): Promise<number> {
    await this.initialize();

    const originalLength = this.trainingData.length;

    if (category) {
      this.trainingData = this.trainingData.filter(item => item.category !== category);
    } else {
      this.trainingData = [];
    }

    await this.saveToStorage();
    this.updateStats();

    return originalLength - this.trainingData.length;
  }

  static async getDataForTraining(minSamplesPerClass: number = 10): Promise<{ image: File; label: string }[]> {
    await this.initialize();

    const verifiedData = this.trainingData.filter(item => 
      item.metadata.verified && item.imageFile && item.metadata.confidence >= 0.7
    );

    // Group by label
    const labelGroups: { [label: string]: TrainingData[] } = {};
    verifiedData.forEach(item => {
      if (!labelGroups[item.label]) {
        labelGroups[item.label] = [];
      }
      labelGroups[item.label].push(item);
    });

    // Select balanced samples
    const trainingSet: { image: File; label: string }[] = [];
    
    Object.entries(labelGroups).forEach(([label, items]) => {
      if (items.length >= minSamplesPerClass) {
        // Shuffle and take required samples
        const shuffled = items.sort(() => Math.random() - 0.5);
        const selected = shuffled.slice(0, Math.min(items.length, minSamplesPerClass * 2));
        
        selected.forEach(item => {
          if (item.imageFile) {
            trainingSet.push({
              image: item.imageFile,
              label: item.label
            });
          }
        });
      }
    });

    return trainingSet;
  }

  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private static async saveToStorage(): Promise<void> {
    try {
      const dataToStore = this.trainingData.map(item => ({
        ...item,
        imageFile: null, // Can't store File objects
        imageUrl: null   // URLs are temporary
      }));
      
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(dataToStore));
    } catch (error) {
      console.error('Failed to save training data:', error);
    }
  }

  private static updateStats(): void {
    // Stats are calculated on-demand in getTrainingStats()
    // This method can be used for any real-time stat updates if needed
  }

  static async generateAugmentedData(originalData: TrainingData[], augmentationCount: number = 3): Promise<TrainingData[]> {
    const augmentedData: TrainingData[] = [];

    for (const original of originalData) {
      if (!original.imageFile) continue;

      for (let i = 0; i < augmentationCount; i++) {
        try {
          const augmentedFile = await this.augmentImage(original.imageFile, i);
          const augmentedItem: TrainingData = {
            ...original,
            id: this.generateId(),
            imageFile: augmentedFile,
            imageUrl: URL.createObjectURL(augmentedFile),
            metadata: {
              ...original.metadata,
              confidence: Math.max(original.metadata.confidence - 0.1, 0.5)
            },
            timestamp: Date.now()
          };
          
          augmentedData.push(augmentedItem);
        } catch (error) {
          console.error('Failed to augment image:', error);
        }
      }
    }

    return augmentedData;
  }

  private static async augmentImage(originalFile: File, augmentationType: number): Promise<File> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        
        // Apply different augmentations based on type
        switch (augmentationType % 4) {
          case 0: // Brightness adjustment
            ctx.filter = 'brightness(1.2)';
            break;
          case 1: // Contrast adjustment
            ctx.filter = 'contrast(1.3)';
            break;
          case 2: // Slight rotation
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.rotate((Math.random() - 0.5) * 0.2); // ±0.1 radians
            ctx.translate(-canvas.width / 2, -canvas.height / 2);
            break;
          case 3: // Saturation adjustment
            ctx.filter = 'saturate(1.1)';
            break;
        }

        ctx.drawImage(img, 0, 0);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const augmentedFile = new File([blob], `aug_${originalFile.name}`, {
              type: originalFile.type
            });
            resolve(augmentedFile);
          }
        }, originalFile.type);
      };

      img.src = URL.createObjectURL(originalFile);
    });
  }
}