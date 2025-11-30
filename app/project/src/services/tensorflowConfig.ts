export const TENSORFLOW_CONFIG = {
  // Model architecture settings
  MODEL: {
    INPUT_SHAPE: [224, 224, 3] as [number, number, number],
    LEARNING_RATE: 0.001,
    BATCH_SIZE: 32,
    EPOCHS: 15,
    VALIDATION_SPLIT: 0.2,
    EARLY_STOPPING_PATIENCE: 3
  },

  // Training settings
  TRAINING: {
    AUTO_SAVE_THRESHOLD: 0.75, // Lower threshold for auto-save
    MIN_TRAINING_SAMPLES: 5, // Reduced minimum samples
    MAX_TRAINING_SAMPLES: 1000,
    DATA_AUGMENTATION: true,
    TRANSFER_LEARNING: false
  },

  // Prediction settings
  PREDICTION: {
    CONFIDENCE_THRESHOLD: 0.4, // Lowered threshold for higher confidence
    TOP_K_PREDICTIONS: 3,
    ENSEMBLE_VOTING: true,
    PREPROCESSING: {
      NORMALIZE: true,
      RESIZE: true,
      AUGMENT_TEST: false
    }
  },

  // Performance settings
  PERFORMANCE: {
    USE_WEBGL: true,
    MEMORY_LIMIT: 512, // MB
    PARALLEL_PREDICTIONS: 3,
    CACHE_MODEL: true,
    WARM_UP_PREDICTIONS: 1
  },

  // Medicine categories with priorities
  CATEGORIES: {
    'diabetes': { priority: 1, color: '#ef4444' },
    'cardiovascular': { priority: 1, color: '#dc2626' },
    'antibiotics': { priority: 2, color: '#f97316' },
    'pain-relief': { priority: 3, color: '#eab308' },
    'gastric': { priority: 3, color: '#22c55e' },
    'steroids': { priority: 1, color: '#a855f7' },
    'anticoagulant': { priority: 1, color: '#ec4899' },
    'thyroid': { priority: 2, color: '#06b6d4' },
    'diuretic': { priority: 2, color: '#84cc16' },
    'neurological': { priority: 2, color: '#6366f1' },
    'antidepressant': { priority: 2, color: '#8b5cf6' }
  },

  // Storage settings
  STORAGE: {
    MODEL_NAME: 'medguardians-tensorflow-model',
    BACKUP_MODELS: 3,
    AUTO_BACKUP: true,
    COMPRESSION: true
  }
};

export const MEDICINE_METADATA = {
  'Metformin': {
    commonNames: ['Metformin HCl', 'Metformin Hydrochloride', 'Glucophage'],
    visualFeatures: ['white tablet', 'round', 'scored'],
    riskLevel: 'medium'
  },
  'Glimepiride': {
    commonNames: ['Amaryl', 'Glimepiride'],
    visualFeatures: ['pink tablet', 'oval', 'scored'],
    riskLevel: 'high'
  },
  'Paracetamol': {
    commonNames: ['Acetaminophen', 'Tylenol', 'Panadol'],
    visualFeatures: ['white tablet', 'caplet', 'round'],
    riskLevel: 'low'
  },
  'Aspirin': {
    commonNames: ['Acetylsalicylic Acid', 'ASA', 'Disprin'],
    visualFeatures: ['white tablet', 'round', 'enteric coated'],
    riskLevel: 'medium'
  },
  'Amoxicillin': {
    commonNames: ['Amoxil', 'Trimox'],
    visualFeatures: ['pink capsule', 'white capsule', 'oval tablet'],
    riskLevel: 'medium'
  },
  'Ibuprofen': {
    commonNames: ['Advil', 'Motrin', 'Brufen'],
    visualFeatures: ['brown tablet', 'orange tablet', 'oval'],
    riskLevel: 'medium'
  },
  'Omeprazole': {
    commonNames: ['Prilosec', 'Losec'],
    visualFeatures: ['purple capsule', 'delayed release'],
    riskLevel: 'low'
  },
  'Atorvastatin': {
    commonNames: ['Lipitor'],
    visualFeatures: ['white tablet', 'oval', 'film coated'],
    riskLevel: 'medium'
  },
  'Lisinopril': {
    commonNames: ['Prinivil', 'Zestril'],
    visualFeatures: ['pink tablet', 'white tablet', 'round'],
    riskLevel: 'high'
  },
  'Amlodipine': {
    commonNames: ['Norvasc'],
    visualFeatures: ['white tablet', 'octagonal'],
    riskLevel: 'medium'
  },
  'Ciprofloxacin': {
    commonNames: ['Cipro'],
    visualFeatures: ['white tablet', 'oval', 'film coated'],
    riskLevel: 'medium'
  },
  'Doxycycline': {
    commonNames: ['Vibramycin'],
    visualFeatures: ['blue capsule', 'yellow capsule'],
    riskLevel: 'medium'
  },
  'Prednisone': {
    commonNames: ['Deltasone'],
    visualFeatures: ['white tablet', 'round', 'scored'],
    riskLevel: 'high'
  },
  'Warfarin': {
    commonNames: ['Coumadin'],
    visualFeatures: ['colored tablet', 'scored', 'various colors'],
    riskLevel: 'critical'
  },
  'Insulin': {
    commonNames: ['Humulin', 'Novolin'],
    visualFeatures: ['vial', 'pen', 'cartridge'],
    riskLevel: 'critical'
  },
  'Levothyroxine': {
    commonNames: ['Synthroid', 'Levoxyl'],
    visualFeatures: ['colored tablet', 'round', 'various colors'],
    riskLevel: 'medium'
  },
  'Hydrochlorothiazide': {
    commonNames: ['HCTZ', 'Microzide'],
    visualFeatures: ['white tablet', 'round', 'scored'],
    riskLevel: 'medium'
  },
  'Losartan': {
    commonNames: ['Cozaar'],
    visualFeatures: ['white tablet', 'oval', 'film coated'],
    riskLevel: 'medium'
  },
  'Gabapentin': {
    commonNames: ['Neurontin'],
    visualFeatures: ['white capsule', 'yellow capsule'],
    riskLevel: 'medium'
  },
  'Sertraline': {
    commonNames: ['Zoloft'],
    visualFeatures: ['blue capsule', 'light blue tablet'],
    riskLevel: 'medium'
  }
};