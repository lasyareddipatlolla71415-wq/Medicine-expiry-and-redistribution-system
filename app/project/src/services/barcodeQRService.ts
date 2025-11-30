import jsQR from 'jsqr';

export interface BarcodeResult {
  type: 'QR' | 'BARCODE';
  data: string;
  medicineInfo?: {
    name?: string;
    manufacturer?: string;
    batchNumber?: string;
    expiryDate?: string;
    ndc?: string; // National Drug Code
  };
}

export class BarcodeQRService {
  static async scanImage(imageFile: File): Promise<BarcodeResult | null> {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();

      return new Promise((resolve) => {
        img.onload = () => {
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          
          // Try QR code detection
          const qrResult = jsQR(imageData.data, imageData.width, imageData.height);
          
          if (qrResult) {
            const medicineInfo = this.parseQRData(qrResult.data);
            resolve({
              type: 'QR',
              data: qrResult.data,
              medicineInfo
            });
          } else {
            // Try barcode detection (simplified)
            const barcodeResult = this.detectBarcode(imageData);
            if (barcodeResult) {
              resolve(barcodeResult);
            } else {
              resolve(null);
            }
          }
        };
        
        img.onerror = () => resolve(null);
        img.src = URL.createObjectURL(imageFile);
      });
    } catch (error) {
      console.error('Barcode/QR scanning failed:', error);
      return null;
    }
  }

  private static parseQRData(data: string): any {
    const result: any = {};
    
    try {
      // Try parsing as JSON first
      const parsed = JSON.parse(data);
      if (parsed.medicine || parsed.drug) {
        return parsed.medicine || parsed.drug;
      }
      return parsed;
    } catch {
      // Parse as structured text
      const lines = data.split(/[\n\r|;]/);
      
      for (const line of lines) {
        const cleanLine = line.trim();
        
        // Medicine name
        if (cleanLine.match(/^(name|medicine|drug):/i)) {
          result.name = cleanLine.split(':')[1].trim();
        }
        
        // Manufacturer
        if (cleanLine.match(/^(mfg|manufacturer|company):/i)) {
          result.manufacturer = cleanLine.split(':')[1].trim();
        }
        
        // Batch number
        if (cleanLine.match(/^(batch|lot|bn):/i)) {
          result.batchNumber = cleanLine.split(':')[1].trim();
        }
        
        // Expiry date
        if (cleanLine.match(/^(exp|expiry|expires?):/i)) {
          result.expiryDate = cleanLine.split(':')[1].trim();
        }
        
        // NDC (National Drug Code)
        if (cleanLine.match(/^(ndc|code):/i)) {
          result.ndc = cleanLine.split(':')[1].trim();
        }
      }
      
      return result;
    }
  }

  private static detectBarcode(imageData: ImageData): BarcodeResult | null {
    // Simplified barcode detection using pattern analysis
    const { data, width, height } = imageData;
    
    // Look for barcode patterns (vertical lines)
    const barcodePattern = this.findBarcodePattern(data, width, height);
    
    if (barcodePattern) {
      // Simulate barcode decoding
      const barcodeData = this.decodeBarcodePattern(barcodePattern);
      const medicineInfo = this.lookupBarcodeData(barcodeData);
      
      return {
        type: 'BARCODE',
        data: barcodeData,
        medicineInfo
      };
    }
    
    return null;
  }

  private static findBarcodePattern(data: Uint8ClampedArray, width: number, height: number): number[] | null {
    const threshold = 128;
    const minBars = 20;
    const pattern: number[] = [];
    
    // Scan horizontal lines for barcode patterns
    for (let y = Math.floor(height * 0.3); y < Math.floor(height * 0.7); y += 5) {
      let currentState = 0; // 0 = white, 1 = black
      let currentLength = 0;
      let bars = 0;
      
      for (let x = 0; x < width; x++) {
        const pixelIndex = (y * width + x) * 4;
        const brightness = (data[pixelIndex] + data[pixelIndex + 1] + data[pixelIndex + 2]) / 3;
        const isBlack = brightness < threshold;
        
        if ((isBlack && currentState === 0) || (!isBlack && currentState === 1)) {
          // State change
          if (currentLength > 0) {
            pattern.push(currentLength);
            bars++;
          }
          currentState = isBlack ? 1 : 0;
          currentLength = 1;
        } else {
          currentLength++;
        }
      }
      
      if (bars >= minBars) {
        return pattern;
      }
      pattern.length = 0; // Reset for next line
    }
    
    return null;
  }

  private static decodeBarcodePattern(pattern: number[]): string {
    // Simplified barcode decoding - in real implementation, use proper barcode algorithms
    const patternSum = pattern.reduce((sum, val) => sum + val, 0);
    const normalizedPattern = pattern.map(val => Math.round((val / patternSum) * 100));
    
    // Generate a pseudo-barcode number based on pattern
    const barcodeNumber = normalizedPattern.slice(0, 12).join('').substring(0, 12);
    return barcodeNumber.padEnd(12, '0');
  }

  private static lookupBarcodeData(barcodeData: string): any {
    // Simulate medicine database lookup
    const medicineDatabase: { [key: string]: any } = {
      '123456789012': {
        name: 'Metformin HCl',
        manufacturer: 'Lupin Pharmaceuticals',
        ndc: '68180-0123-01'
      },
      '234567890123': {
        name: 'Glimepiride',
        manufacturer: 'Sun Pharma',
        ndc: '62756-0234-01'
      },
      '345678901234': {
        name: 'Paracetamol',
        manufacturer: 'Cipla Limited',
        ndc: '69097-0345-01'
      }
    };
    
    // Try exact match first
    if (medicineDatabase[barcodeData]) {
      return medicineDatabase[barcodeData];
    }
    
    // Try partial matches
    for (const [code, info] of Object.entries(medicineDatabase)) {
      if (barcodeData.startsWith(code.substring(0, 6))) {
        return info;
      }
    }
    
    return {
      name: 'Unknown Medicine',
      manufacturer: 'Unknown',
      ndc: barcodeData
    };
  }

  static async scanVideo(videoElement: HTMLVideoElement): Promise<BarcodeResult | null> {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      
      canvas.width = videoElement.videoWidth;
      canvas.height = videoElement.videoHeight;
      ctx.drawImage(videoElement, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Try QR code detection
      const qrResult = jsQR(imageData.data, imageData.width, imageData.height);
      
      if (qrResult) {
        const medicineInfo = this.parseQRData(qrResult.data);
        return {
          type: 'QR',
          data: qrResult.data,
          medicineInfo
        };
      }
      
      return null;
    } catch (error) {
      console.error('Video scanning failed:', error);
      return null;
    }
  }
}