export class HuggingFaceService {
  private static readonly API_URL = 'https://api-inference.huggingface.co/models/Salesforce/blip-image-captioning-base';
  
  static async analyzeMedicineImage(imageFile: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', imageFile);
    
    try {
      const response = await fetch(this.API_URL, {
        method: 'POST',
        body: formData,
      });
      
      const result = await response.json();
      return result[0]?.generated_text || 'medicine tablet';
    } catch (error) {
      console.error('HuggingFace API error:', error);
      return 'medicine tablet';
    }
  }
}