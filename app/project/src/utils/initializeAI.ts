import { UnifiedAIDetectionService } from '../services/unifiedAIDetectionService';
import { TENSORFLOW_CONFIG } from '../services/tensorflowConfig';

export const initializeAIServices = async (): Promise<void> => {
  try {
    console.log('🤖 Initializing AI Detection Services...');
    console.log('🧠 TensorFlow.js is the PRIMARY AI module');
    
    // Initialize TensorFlow first as primary AI module
    const { TensorFlowMedicineModel } = await import('../services/tensorflowMedicineModel');
    await TensorFlowMedicineModel.initializeModel();
    console.log('✅ TensorFlow AI module initialized');
    
    // Initialize unified service (includes other AI modules)
    await UnifiedAIDetectionService.initialize();
    
    console.log('✅ All AI Detection Services initialized successfully');
    console.log('🎯 TensorFlow confidence threshold: 60%');
    console.log('📊 Supporting 20 medicine classes');
  } catch (error) {
    console.error('❌ Failed to initialize AI services:', error);
    console.log('🔄 Falling back to basic detection methods');
    // Don't throw error to prevent app from crashing
    // Services will use fallback methods
  }
};

// Cleanup function for when the app unmounts
export const cleanupAIServices = async (): Promise<void> => {
  try {
    await UnifiedAIDetectionService.cleanup();
    console.log('🧹 AI services cleaned up');
  } catch (error) {
    console.error('Failed to cleanup AI services:', error);
  }
};