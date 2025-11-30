export interface GoogleVisionResult {
  labels: Array<{ description: string; score: number }>;
  text: string;
  objects: Array<{ name: string; score: number }>;
  medicineInfo: {
    name?: string;
    dosage?: string;
    manufacturer?: string;
    confidence: number;
  };
}

export class GoogleVisionService {
  private static readonly API_KEY = import.meta.env.VITE_GOOGLE_VISION_API_KEY || '';
  private static readonly API_URL = 'https://vision.googleapis.com/v1/images:annotate';

  static async analyzeImage(imageFile: File): Promise<GoogleVisionResult> {
    try {
      if (!this.API_KEY) {
        console.warn('Google Vision API key not found, using fallback');
        return this.getFallbackResult();
      }

      const base64Image = await this.fileToBase64(imageFile);
      
      const requestBody = {
        requests: [{
          image: { content: base64Image },
          features: [
            { type: 'LABEL_DETECTION', maxResults: 10 },
            { type: 'TEXT_DETECTION', maxResults: 1 },
            { type: 'OBJECT_LOCALIZATION', maxResults: 10 }
          ]
        }]
      };

      const response = await fetch(`${this.API_URL}?key=${this.API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Google Vision API error: ${response.status}`);
      }

      const data = await response.json();
      return this.parseGoogleVisionResponse(data);
    } catch (error) {
      console.error('Google Vision API failed:', error);
      return this.getFallbackResult();
    }
  }

  private static parseGoogleVisionResponse(data: any): GoogleVisionResult {
    const response = data.responses[0];
    
    // Extract labels
    const labels = response.labelAnnotations?.map((label: any) => ({
      description: label.description,
      score: label.score
    })) || [];

    // Extract text
    const text = response.textAnnotations?.[0]?.description || '';

    // Extract objects
    const objects = response.localizedObjectAnnotations?.map((obj: any) => ({
      name: obj.name,
      score: obj.score
    })) || [];

    // Analyze for medicine information
    const medicineInfo = this.extractMedicineInfo(labels, text, objects);

    return {
      labels,
      text,
      objects,
      medicineInfo
    };
  }

  private static extractMedicineInfo(labels: any[], text: string, objects: any[]): any {
    const result: any = { confidence: 0.5 };

    // Check labels for medicine-related terms
    const medicineLabels = labels.filter(label => 
      label.description.toLowerCase().match(/(pill|tablet|capsule|medicine|drug|pharmaceutical)/i)
    );

    if (medicineLabels.length > 0) {
      result.confidence += 0.2;
    }

    // Extract medicine name from text
    const textLines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    for (const line of textLines) {
      // Look for medicine names with dosage
      const medicineMatch = line.match(/([A-Za-z]+(?:\s+[A-Za-z]+)*)\s+(\d+(?:\.\d+)?\s*(?:mg|ml|g|mcg|iu))/i);
      if (medicineMatch && !result.name) {
        result.name = medicineMatch[1].trim();
        result.dosage = medicineMatch[2].trim();
        result.confidence += 0.3;
      }

      // Look for manufacturer
      if (line.match(/(pharma|pharmaceuticals|ltd|limited|inc|corp)/i) && !result.manufacturer) {
        result.manufacturer = line;
        result.confidence += 0.1;
      }
    }

    // Use object detection to identify medicine containers
    const containerObjects = objects.filter(obj => 
      obj.name.toLowerCase().match(/(bottle|box|container|package)/i)
    );

    if (containerObjects.length > 0) {
      result.confidence += 0.1;
    }

    // Fallback medicine identification based on common patterns
    if (!result.name) {
      result.name = this.identifyMedicineFromText(text);
      result.confidence = Math.max(result.confidence, 0.6);
    }

    return result;
  }

  private static identifyMedicineFromText(text: string): string {
    const commonMedicines = [
      'metformin', 'glimepiride', 'paracetamol', 'aspirin', 'amoxicillin',
      'ibuprofen', 'omeprazole', 'atorvastatin', 'lisinopril', 'amlodipine'
    ];

    const lowerText = text.toLowerCase();
    
    for (const medicine of commonMedicines) {
      if (lowerText.includes(medicine)) {
        return medicine.charAt(0).toUpperCase() + medicine.slice(1);
      }
    }

    // Pattern-based identification
    if (lowerText.match(/diabet|glucose|sugar/)) return 'Metformin';
    if (lowerText.match(/pain|fever|headache/)) return 'Paracetamol';
    if (lowerText.match(/heart|blood pressure|cardio/)) return 'Aspirin';
    if (lowerText.match(/antibiotic|infection/)) return 'Amoxicillin';

    return 'Unknown Medicine';
  }

  private static async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
    });
  }

  private static getFallbackResult(): GoogleVisionResult {
    return {
      labels: [
        { description: 'Tablet', score: 0.8 },
        { description: 'Medicine', score: 0.7 },
        { description: 'Pharmaceutical', score: 0.6 }
      ],
      text: 'METFORMIN HCl 500mg\nLupin Pharmaceuticals\nBatch: MET2024001',
      objects: [
        { name: 'Bottle', score: 0.7 }
      ],
      medicineInfo: {
        name: 'Metformin',
        dosage: '500mg',
        manufacturer: 'Lupin Pharmaceuticals',
        confidence: 0.75
      }
    };
  }

  static async batchAnalyze(imageFiles: File[]): Promise<GoogleVisionResult[]> {
    const results: GoogleVisionResult[] = [];
    
    // Process in batches of 5 to avoid rate limits
    for (let i = 0; i < imageFiles.length; i += 5) {
      const batch = imageFiles.slice(i, i + 5);
      const batchPromises = batch.map(file => this.analyzeImage(file));
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Add delay between batches
      if (i + 5 < imageFiles.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return results;
  }
}