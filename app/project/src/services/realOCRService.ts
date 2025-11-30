import { createWorker } from 'tesseract.js';

export interface OCRResult {
  text: string;
  confidence: number;
  medicineInfo: {
    name?: string;
    dosage?: string;
    expiryDate?: string;
    manufacturer?: string;
    batchNumber?: string;
  };
}

export class RealOCRService {
  private static worker: any = null;

  static async initializeOCR(): Promise<void> {
    if (!this.worker) {
      this.worker = await createWorker('eng');
      await this.worker.setParameters({
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,/:-() ',
      });
    }
  }

  static async extractText(imageFile: File): Promise<OCRResult> {
    try {
      await this.initializeOCR();
      
      const { data: { text, confidence } } = await this.worker.recognize(imageFile);
      const medicineInfo = this.parseMedicineText(text);
      
      return {
        text: text.trim(),
        confidence: confidence / 100,
        medicineInfo
      };
    } catch (error) {
      console.error('OCR failed:', error);
      return {
        text: '',
        confidence: 0,
        medicineInfo: {}
      };
    }
  }

  private static parseMedicineText(text: string): any {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    const result: any = {};

    for (const line of lines) {
      // Medicine name and dosage
      const dosageMatch = line.match(/(.+?)\s+(\d+(?:\.\d+)?\s*(?:mg|ml|g|mcg|iu))/i);
      if (dosageMatch && !result.name) {
        result.name = dosageMatch[1].trim();
        result.dosage = dosageMatch[2].trim();
      }

      // Manufacturer
      if (line.match(/(pharma|pharmaceuticals|ltd|limited|inc|corp|bayer|pfizer|cipla|sun|lupin)/i)) {
        result.manufacturer = line;
      }

      // Batch number
      const batchMatch = line.match(/(?:batch|lot|b\.no|batch no)[\s:]*([a-z0-9]+)/i);
      if (batchMatch) {
        result.batchNumber = batchMatch[1];
      }

      // Expiry date
      const expiryMatch = line.match(/(?:exp|expiry|expires?)[\s:]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}[\/\-]\d{4})/i);
      if (expiryMatch) {
        result.expiryDate = this.normalizeDate(expiryMatch[1]);
      }
    }

    return result;
  }

  private static normalizeDate(dateStr: string): string {
    try {
      const parts = dateStr.split(/[\/\-]/);
      if (parts.length === 2) {
        // MM/YYYY format
        const [month, year] = parts;
        return `${year}-${month.padStart(2, '0')}-28`;
      } else if (parts.length === 3) {
        // DD/MM/YYYY or MM/DD/YYYY format
        let [first, second, third] = parts;
        if (third.length === 2) third = '20' + third;
        
        // Assume MM/DD/YYYY if first part > 12
        if (parseInt(first) > 12) {
          return `${third}-${second.padStart(2, '0')}-${first.padStart(2, '0')}`;
        } else {
          return `${third}-${first.padStart(2, '0')}-${second.padStart(2, '0')}`;
        }
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  }

  static async cleanup(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}