export class GoogleAPIService {
  private static readonly API_KEY = import.meta.env.VITE_API_KEY;

  static async analyzeImage(imageBase64: string): Promise<any> {
    if (!this.API_KEY) {
      throw new Error('Google API key not configured');
    }

    try {
      const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${this.API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [{
            image: {
              content: imageBase64
            },
            features: [
              { type: 'TEXT_DETECTION', maxResults: 10 },
              { type: 'LABEL_DETECTION', maxResults: 10 }
            ]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Google Vision API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.parseMedicineInfo(data.responses[0]);
    } catch (error) {
      console.error('Google API Service Error:', error);
      throw error;
    }
  }

  private static parseMedicineInfo(response: any): any {
    const textAnnotations = response.textAnnotations || [];
    const labelAnnotations = response.labelAnnotations || [];
    
    const fullText = textAnnotations[0]?.description || '';
    const labels = labelAnnotations.map((label: any) => label.description.toLowerCase());

    // Extract medicine information from text
    const medicineInfo = {
      name: this.extractMedicineName(fullText),
      dosage: this.extractDosage(fullText),
      expiryDate: this.extractExpiryDate(fullText),
      manufacturer: this.extractManufacturer(fullText),
      batchNumber: this.extractBatchNumber(fullText),
      category: this.determineCategory(fullText, labels),
      activeIngredient: this.extractActiveIngredient(fullText),
      confidence: 0.9
    };

    return medicineInfo;
  }

  private static extractMedicineName(text: string): string {
    const commonMedicines = ['metformin', 'aspirin', 'paracetamol', 'ibuprofen', 'amoxicillin'];
    const lowerText = text.toLowerCase();
    
    for (const medicine of commonMedicines) {
      if (lowerText.includes(medicine)) {
        return medicine.charAt(0).toUpperCase() + medicine.slice(1);
      }
    }
    
    return 'Unknown Medicine';
  }

  private static extractDosage(text: string): string {
    const dosageMatch = text.match(/(\d+)\s*(mg|g|ml)/i);
    return dosageMatch ? `${dosageMatch[1]}${dosageMatch[2].toLowerCase()}` : '500mg';
  }

  private static extractExpiryDate(text: string): string {
    const dateMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
    if (dateMatch) {
      const year = dateMatch[3].length === 2 ? `20${dateMatch[3]}` : dateMatch[3];
      return `${year}-${dateMatch[2].padStart(2, '0')}-${dateMatch[1].padStart(2, '0')}`;
    }
    return '2025-12-31';
  }

  private static extractManufacturer(text: string): string {
    const manufacturers = ['cipla', 'sun pharma', 'lupin', 'ranbaxy', 'bayer'];
    const lowerText = text.toLowerCase();
    
    for (const manufacturer of manufacturers) {
      if (lowerText.includes(manufacturer)) {
        return manufacturer.split(' ').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');
      }
    }
    
    return 'Generic Manufacturer';
  }

  private static extractBatchNumber(text: string): string {
    const batchMatch = text.match(/batch[:\s]*([A-Z0-9]+)/i);
    return batchMatch ? batchMatch[1] : 'BATCH2024';
  }

  private static determineCategory(text: string, labels: string[]): string {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('diabetes') || lowerText.includes('metformin')) return 'diabetes';
    if (lowerText.includes('heart') || lowerText.includes('aspirin')) return 'cardiovascular';
    if (lowerText.includes('pain') || lowerText.includes('paracetamol')) return 'pain-relief';
    if (lowerText.includes('antibiotic') || lowerText.includes('amoxicillin')) return 'antibiotics';
    
    return 'other';
  }

  private static extractActiveIngredient(text: string): string {
    const ingredients = {
      'metformin': 'Metformin Hydrochloride',
      'aspirin': 'Acetylsalicylic Acid',
      'paracetamol': 'Acetaminophen',
      'ibuprofen': 'Ibuprofen',
      'amoxicillin': 'Amoxicillin Trihydrate'
    };
    
    const lowerText = text.toLowerCase();
    for (const [medicine, ingredient] of Object.entries(ingredients)) {
      if (lowerText.includes(medicine)) {
        return ingredient;
      }
    }
    
    return 'Unknown Active Ingredient';
  }
}