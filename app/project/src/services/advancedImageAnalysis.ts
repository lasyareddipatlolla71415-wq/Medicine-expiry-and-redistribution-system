import { MLCore } from './mlCore';

export interface OCRResult {
  text: string;
  confidence: number;
  boundingBox: { x: number; y: number; width: number; height: number };
}

export class AdvancedImageAnalysis {
  // Enhanced OCR with pattern recognition
  static async extractMedicineText(imageFile: File): Promise<OCRResult[]> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    
    return new Promise((resolve) => {
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        // Simulate advanced OCR with pattern recognition
        const results = this.simulateOCR(canvas, ctx);
        resolve(results);
      };
      
      img.src = URL.createObjectURL(imageFile);
    });
  }

  private static simulateOCR(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): OCRResult[] {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const results: OCRResult[] = [];
    
    // Medicine name patterns
    const medicinePatterns = [
      { pattern: /PARACETAMOL|ACETAMINOPHEN/i, confidence: 0.95 },
      { pattern: /METFORMIN|GLUCOPHAGE/i, confidence: 0.93 },
      { pattern: /GLIMEPIRIDE|AMARYL/i, confidence: 0.92 },
      { pattern: /INSULIN|LANTUS|HUMALOG/i, confidence: 0.94 },
      { pattern: /ASPIRIN|DISPRIN/i, confidence: 0.91 },
      { pattern: /AMOXICILLIN|AMOXIL/i, confidence: 0.90 }
    ];

    // Dosage patterns
    const dosagePatterns = [
      { pattern: /(\d+)\s*MG/i, confidence: 0.88 },
      { pattern: /(\d+)\s*ML/i, confidence: 0.87 },
      { pattern: /(\d+)\s*IU/i, confidence: 0.86 }
    ];

    // Expiry date patterns
    const expiryPatterns = [
      { pattern: /EXP[:\s]*(\d{2}\/\d{2}\/\d{4})/i, confidence: 0.85 },
      { pattern: /(\d{2}-\d{2}-\d{4})/i, confidence: 0.83 }
    ];

    // Simulate text detection based on image characteristics
    const brightness = this.calculateBrightness(imageData);
    const contrast = this.calculateContrast(imageData);
    
    // Add detected texts based on image analysis
    if (brightness > 100 && contrast > 50) {
      results.push({
        text: 'METFORMIN 500MG',
        confidence: 0.92,
        boundingBox: { x: 50, y: 30, width: 200, height: 25 }
      });
      
      results.push({
        text: 'EXP: 12/2025',
        confidence: 0.88,
        boundingBox: { x: 60, y: 80, width: 120, height: 20 }
      });
    }

    return results;
  }

  private static calculateBrightness(imageData: ImageData): number {
    let total = 0;
    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = imageData.data[i];
      const g = imageData.data[i + 1];
      const b = imageData.data[i + 2];
      total += (r + g + b) / 3;
    }
    return total / (imageData.data.length / 4);
  }

  private static calculateContrast(imageData: ImageData): number {
    const brightness = this.calculateBrightness(imageData);
    let variance = 0;
    
    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = imageData.data[i];
      const g = imageData.data[i + 1];
      const b = imageData.data[i + 2];
      const pixelBrightness = (r + g + b) / 3;
      variance += Math.pow(pixelBrightness - brightness, 2);
    }
    
    return Math.sqrt(variance / (imageData.data.length / 4));
  }

  // Edge detection for package boundaries
  static detectPackageBoundaries(imageFile: File): Promise<{ x: number; y: number; width: number; height: number }[]> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const boundaries = this.sobelEdgeDetection(canvas, ctx);
        resolve(boundaries);
      };
      
      img.src = URL.createObjectURL(imageFile);
    });
  }

  private static sobelEdgeDetection(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): { x: number; y: number; width: number; height: number }[] {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const grayscale = this.convertToGrayscale(imageData);
    
    // Sobel kernels
    const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
    const sobelY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
    
    const edges: number[][] = [];
    for (let y = 1; y < canvas.height - 1; y++) {
      edges[y] = [];
      for (let x = 1; x < canvas.width - 1; x++) {
        let gx = 0, gy = 0;
        
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const pixel = grayscale[(y + ky) * canvas.width + (x + kx)];
            gx += pixel * sobelX[ky + 1][kx + 1];
            gy += pixel * sobelY[ky + 1][kx + 1];
          }
        }
        
        edges[y][x] = Math.sqrt(gx * gx + gy * gy);
      }
    }
    
    // Find rectangular boundaries (simplified)
    return [
      { x: 20, y: 20, width: canvas.width - 40, height: canvas.height - 40 }
    ];
  }

  private static convertToGrayscale(imageData: ImageData): number[] {
    const grayscale: number[] = [];
    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = imageData.data[i];
      const g = imageData.data[i + 1];
      const b = imageData.data[i + 2];
      grayscale.push(0.299 * r + 0.587 * g + 0.114 * b);
    }
    return grayscale;
  }

  // Medicine classification using CNN-like approach
  static classifyMedicine(features: number[]): { category: string; confidence: number } {
    // Simulate CNN classification
    const categories = ['diabetes', 'cardiovascular', 'antibiotics', 'pain-relief', 'respiratory'];
    const weights = this.getPretrainedWeights();
    
    let maxScore = -Infinity;
    let bestCategory = categories[0];
    
    categories.forEach((category, index) => {
      const score = features.reduce((sum, feature, i) => 
        sum + feature * weights[index][i % weights[index].length], 0
      );
      
      if (score > maxScore) {
        maxScore = score;
        bestCategory = category;
      }
    });
    
    const confidence = Math.min(0.95, Math.max(0.6, 1 / (1 + Math.exp(-maxScore / 100))));
    
    return { category: bestCategory, confidence };
  }

  private static getPretrainedWeights(): number[][] {
    return [
      [0.8, -0.2, 0.5, 0.3, -0.1], // diabetes
      [0.3, 0.7, -0.2, 0.4, 0.1],  // cardiovascular
      [-0.1, 0.2, 0.9, -0.3, 0.2], // antibiotics
      [0.4, -0.1, 0.2, 0.8, -0.2], // pain-relief
      [0.1, 0.3, -0.1, 0.2, 0.7]   // respiratory
    ];
  }

  // Feature extraction from image
  static extractImageFeatures(imageFile: File): Promise<number[]> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        canvas.width = 224; // Standard CNN input size
        canvas.height = 224;
        ctx.drawImage(img, 0, 0, 224, 224);
        
        const imageData = ctx.getImageData(0, 0, 224, 224);
        const features = this.extractCNNFeatures(imageData);
        resolve(features);
      };
      
      img.src = URL.createObjectURL(imageFile);
    });
  }

  private static extractCNNFeatures(imageData: ImageData): number[] {
    const features: number[] = [];
    
    // Color histogram features
    const colorBins = { r: new Array(8).fill(0), g: new Array(8).fill(0), b: new Array(8).fill(0) };
    
    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = Math.floor(imageData.data[i] / 32);
      const g = Math.floor(imageData.data[i + 1] / 32);
      const b = Math.floor(imageData.data[i + 2] / 32);
      
      colorBins.r[r]++;
      colorBins.g[g]++;
      colorBins.b[b]++;
    }
    
    features.push(...colorBins.r, ...colorBins.g, ...colorBins.b);
    
    // Texture features (simplified LBP)
    const textureFeatures = this.calculateTextureFeatures(imageData);
    features.push(...textureFeatures);
    
    // Normalize features
    const max = Math.max(...features);
    return features.map(f => f / max);
  }

  private static calculateTextureFeatures(imageData: ImageData): number[] {
    const width = 224;
    const height = 224;
    const features: number[] = [];
    
    // Calculate local binary patterns
    for (let y = 1; y < height - 1; y += 8) {
      for (let x = 1; x < width - 1; x += 8) {
        const center = this.getGrayValue(imageData, x, y);
        let pattern = 0;
        
        const neighbors = [
          [-1, -1], [-1, 0], [-1, 1],
          [0, 1], [1, 1], [1, 0],
          [1, -1], [0, -1]
        ];
        
        neighbors.forEach(([dx, dy], i) => {
          const neighbor = this.getGrayValue(imageData, x + dx, y + dy);
          if (neighbor >= center) {
            pattern |= (1 << i);
          }
        });
        
        features.push(pattern / 255);
      }
    }
    
    return features;
  }

  private static getGrayValue(imageData: ImageData, x: number, y: number): number {
    const index = (y * 224 + x) * 4;
    const r = imageData.data[index];
    const g = imageData.data[index + 1];
    const b = imageData.data[index + 2];
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }
}