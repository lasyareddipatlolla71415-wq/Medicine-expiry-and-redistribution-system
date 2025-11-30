// LDA and PCA Algorithms for Enhanced Medicine Detection
// Linear Discriminant Analysis (LDA) and Principal Component Analysis (PCA)

export interface MedicineFeatures {
  colorHistogram: number[];
  textureFeatures: number[];
  shapeFeatures: number[];
  edgeFeatures: number[];
  spatialFeatures: number[];
}

export interface LDAResult {
  transformedFeatures: number[];
  discriminantVectors: number[][];
  classificationScore: number;
  predictedClass: string;
}

export interface PCAResult {
  principalComponents: number[];
  eigenVectors: number[][];
  eigenValues: number[];
  varianceExplained: number[];
  reducedFeatures: number[];
}

// Principal Component Analysis for dimensionality reduction
export class PCAAnalyzer {
  private eigenVectors: number[][] = [];
  private eigenValues: number[] = [];
  private mean: number[] = [];
  private numComponents: number;

  constructor(numComponents: number = 50) {
    this.numComponents = numComponents;
  }

  // Train PCA on medicine image features
  fit(features: number[][]): void {
    const n = features.length;
    const d = features[0].length;
    
    // Calculate mean
    this.mean = new Array(d).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < d; j++) {
        this.mean[j] += features[i][j];
      }
    }
    this.mean = this.mean.map(val => val / n);

    // Center the data
    const centeredData = features.map(row => 
      row.map((val, idx) => val - this.mean[idx])
    );

    // Calculate covariance matrix
    const covariance = this.calculateCovariance(centeredData);
    
    // Compute eigenvalues and eigenvectors
    const eigen = this.eigenDecomposition(covariance);
    this.eigenValues = eigen.values;
    this.eigenVectors = eigen.vectors;

    // Sort by eigenvalues (descending)
    const sortedIndices = this.eigenValues
      .map((val, idx) => ({ val, idx }))
      .sort((a, b) => b.val - a.val)
      .map(item => item.idx);

    this.eigenValues = sortedIndices.map(idx => this.eigenValues[idx]);
    this.eigenVectors = sortedIndices.map(idx => this.eigenVectors[idx]);

    // Keep only top components
    this.eigenValues = this.eigenValues.slice(0, this.numComponents);
    this.eigenVectors = this.eigenVectors.slice(0, this.numComponents);
  }

  // Transform features using PCA
  transform(features: number[]): PCAResult {
    // Center the features
    const centeredFeatures = features.map((val, idx) => val - this.mean[idx]);
    
    // Project onto principal components
    const principalComponents = this.eigenVectors.map(eigenvector =>
      centeredFeatures.reduce((sum, val, idx) => sum + val * eigenvector[idx], 0)
    );

    // Calculate variance explained
    const totalVariance = this.eigenValues.reduce((sum, val) => sum + val, 0);
    const varianceExplained = this.eigenValues.map(val => val / totalVariance);

    return {
      principalComponents,
      eigenVectors: this.eigenVectors,
      eigenValues: this.eigenValues,
      varianceExplained,
      reducedFeatures: principalComponents
    };
  }

  private calculateCovariance(data: number[][]): number[][] {
    const n = data.length;
    const d = data[0].length;
    const covariance: number[][] = Array(d).fill(null).map(() => Array(d).fill(0));

    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        let sum = 0;
        for (let k = 0; k < n; k++) {
          sum += data[k][i] * data[k][j];
        }
        covariance[i][j] = sum / (n - 1);
      }
    }

    return covariance;
  }

  private eigenDecomposition(matrix: number[][]): { values: number[]; vectors: number[][] } {
    // Simplified eigenvalue decomposition using power iteration
    const n = matrix.length;
    const values: number[] = [];
    const vectors: number[][] = [];

    for (let comp = 0; comp < Math.min(n, this.numComponents); comp++) {
      let vector = Array(n).fill(0).map(() => Math.random());
      let eigenvalue = 0;

      // Power iteration
      for (let iter = 0; iter < 100; iter++) {
        const newVector = this.matrixVectorMultiply(matrix, vector);
        eigenvalue = this.vectorNorm(newVector);
        vector = newVector.map(val => val / eigenvalue);
      }

      values.push(eigenvalue);
      vectors.push([...vector]);

      // Deflate matrix for next component
      matrix = this.deflateMatrix(matrix, vector, eigenvalue);
    }

    return { values, vectors };
  }

  private matrixVectorMultiply(matrix: number[][], vector: number[]): number[] {
    return matrix.map(row => 
      row.reduce((sum, val, idx) => sum + val * vector[idx], 0)
    );
  }

  private vectorNorm(vector: number[]): number {
    return Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  }

  private deflateMatrix(matrix: number[][], vector: number[], eigenvalue: number): number[][] {
    const n = matrix.length;
    const deflated: number[][] = Array(n).fill(null).map(() => Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        deflated[i][j] = matrix[i][j] - eigenvalue * vector[i] * vector[j];
      }
    }

    return deflated;
  }
}

// Linear Discriminant Analysis for classification
export class LDAClassifier {
  private classMeans: { [className: string]: number[] } = {};
  private overallMean: number[] = [];
  private withinClassScatter: number[][] = [];
  private betweenClassScatter: number[][] = [];
  private discriminantVectors: number[][] = [];
  private classes: string[] = [];

  // Train LDA on labeled medicine features
  fit(features: number[][], labels: string[]): void {
    this.classes = [...new Set(labels)];
    const numFeatures = features[0].length;
    
    // Calculate class means
    this.classes.forEach(className => {
      const classFeatures = features.filter((_, idx) => labels[idx] === className);
      this.classMeans[className] = this.calculateMean(classFeatures);
    });

    // Calculate overall mean
    this.overallMean = this.calculateMean(features);

    // Calculate within-class scatter matrix
    this.withinClassScatter = this.calculateWithinClassScatter(features, labels, numFeatures);

    // Calculate between-class scatter matrix
    this.betweenClassScatter = this.calculateBetweenClassScatter(labels, numFeatures);

    // Solve generalized eigenvalue problem: Sb * v = λ * Sw * v
    this.discriminantVectors = this.solveGeneralizedEigenProblem();
  }

  // Classify medicine using LDA
  classify(features: number[]): LDAResult {
    // Transform features using discriminant vectors
    const transformedFeatures = this.discriminantVectors.map(vector =>
      features.reduce((sum, val, idx) => sum + val * vector[idx], 0)
    );

    // Calculate distances to class means in transformed space
    let bestClass = this.classes[0];
    let minDistance = Infinity;
    let maxScore = -Infinity;

    this.classes.forEach(className => {
      const transformedClassMean = this.discriminantVectors.map(vector =>
        this.classMeans[className].reduce((sum, val, idx) => sum + val * vector[idx], 0)
      );

      const distance = this.euclideanDistance(transformedFeatures, transformedClassMean);
      const score = 1 / (1 + distance); // Convert distance to score

      if (score > maxScore) {
        maxScore = score;
        bestClass = className;
        minDistance = distance;
      }
    });

    return {
      transformedFeatures,
      discriminantVectors: this.discriminantVectors,
      classificationScore: maxScore,
      predictedClass: bestClass
    };
  }

  private calculateMean(data: number[][]): number[] {
    const numFeatures = data[0].length;
    const mean = new Array(numFeatures).fill(0);
    
    data.forEach(row => {
      row.forEach((val, idx) => {
        mean[idx] += val;
      });
    });

    return mean.map(val => val / data.length);
  }

  private calculateWithinClassScatter(features: number[][], labels: string[], numFeatures: number): number[][] {
    const scatter: number[][] = Array(numFeatures).fill(null).map(() => Array(numFeatures).fill(0));

    this.classes.forEach(className => {
      const classFeatures = features.filter((_, idx) => labels[idx] === className);
      const classMean = this.classMeans[className];

      classFeatures.forEach(feature => {
        const diff = feature.map((val, idx) => val - classMean[idx]);
        
        for (let i = 0; i < numFeatures; i++) {
          for (let j = 0; j < numFeatures; j++) {
            scatter[i][j] += diff[i] * diff[j];
          }
        }
      });
    });

    return scatter;
  }

  private calculateBetweenClassScatter(labels: string[], numFeatures: number): number[][] {
    const scatter: number[][] = Array(numFeatures).fill(null).map(() => Array(numFeatures).fill(0));

    this.classes.forEach(className => {
      const classCount = labels.filter(label => label === className).length;
      const classMean = this.classMeans[className];
      const diff = classMean.map((val, idx) => val - this.overallMean[idx]);

      for (let i = 0; i < numFeatures; i++) {
        for (let j = 0; j < numFeatures; j++) {
          scatter[i][j] += classCount * diff[i] * diff[j];
        }
      }
    });

    return scatter;
  }

  private solveGeneralizedEigenProblem(): number[][] {
    // Simplified solution: use pseudo-inverse of within-class scatter
    const swInv = this.pseudoInverse(this.withinClassScatter);
    const product = this.matrixMultiply(swInv, this.betweenClassScatter);
    
    // Find eigenvectors of Sw^-1 * Sb
    const eigen = this.eigenDecomposition(product);
    return eigen.vectors.slice(0, Math.min(this.classes.length - 1, 10));
  }

  private pseudoInverse(matrix: number[][]): number[][] {
    const n = matrix.length;
    const identity: number[][] = Array(n).fill(null).map((_, i) => 
      Array(n).fill(0).map((_, j) => i === j ? 1 : 0)
    );

    // Add small regularization term
    for (let i = 0; i < n; i++) {
      matrix[i][i] += 1e-6;
    }

    return this.gaussianElimination(matrix, identity);
  }

  private gaussianElimination(A: number[][], B: number[][]): number[][] {
    const n = A.length;
    const augmented = A.map((row, i) => [...row, ...B[i]]);

    // Forward elimination
    for (let i = 0; i < n; i++) {
      // Find pivot
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(augmented[k][i]) > Math.abs(augmented[maxRow][i])) {
          maxRow = k;
        }
      }
      [augmented[i], augmented[maxRow]] = [augmented[maxRow], augmented[i]];

      // Make diagonal 1
      const pivot = augmented[i][i];
      if (Math.abs(pivot) > 1e-10) {
        for (let j = 0; j < 2 * n; j++) {
          augmented[i][j] /= pivot;
        }
      }

      // Eliminate column
      for (let k = 0; k < n; k++) {
        if (k !== i) {
          const factor = augmented[k][i];
          for (let j = 0; j < 2 * n; j++) {
            augmented[k][j] -= factor * augmented[i][j];
          }
        }
      }
    }

    // Extract inverse
    return augmented.map(row => row.slice(n));
  }

  private matrixMultiply(A: number[][], B: number[][]): number[][] {
    const result: number[][] = Array(A.length).fill(null).map(() => Array(B[0].length).fill(0));
    
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < B[0].length; j++) {
        for (let k = 0; k < B.length; k++) {
          result[i][j] += A[i][k] * B[k][j];
        }
      }
    }

    return result;
  }

  private eigenDecomposition(matrix: number[][]): { values: number[]; vectors: number[][] } {
    const n = matrix.length;
    const values: number[] = [];
    const vectors: number[][] = [];

    for (let comp = 0; comp < Math.min(n, 10); comp++) {
      let vector = Array(n).fill(0).map(() => Math.random());
      let eigenvalue = 0;

      for (let iter = 0; iter < 50; iter++) {
        const newVector = matrix.map(row => 
          row.reduce((sum, val, idx) => sum + val * vector[idx], 0)
        );
        eigenvalue = Math.sqrt(newVector.reduce((sum, val) => sum + val * val, 0));
        vector = newVector.map(val => val / eigenvalue);
      }

      values.push(eigenvalue);
      vectors.push([...vector]);
    }

    return { values, vectors };
  }

  private euclideanDistance(a: number[], b: number[]): number {
    return Math.sqrt(a.reduce((sum, val, idx) => sum + Math.pow(val - b[idx], 2), 0));
  }
}

// Enhanced feature extractor for medicine images
export class MedicineFeatureExtractor {
  
  // Extract comprehensive features from medicine image
  extractFeatures(imageData: ImageData): MedicineFeatures {
    return {
      colorHistogram: this.extractColorHistogram(imageData),
      textureFeatures: this.extractTextureFeatures(imageData),
      shapeFeatures: this.extractShapeFeatures(imageData),
      edgeFeatures: this.extractEdgeFeatures(imageData),
      spatialFeatures: this.extractSpatialFeatures(imageData)
    };
  }

  // Extract color histogram features
  private extractColorHistogram(imageData: ImageData): number[] {
    const bins = 32; // 32 bins per channel
    const histogram = {
      r: new Array(bins).fill(0),
      g: new Array(bins).fill(0),
      b: new Array(bins).fill(0),
      hsv: new Array(bins * 3).fill(0)
    };

    for (let i = 0; i < imageData.data.length; i += 4) {
      const r = imageData.data[i];
      const g = imageData.data[i + 1];
      const b = imageData.data[i + 2];

      // RGB histogram
      histogram.r[Math.floor(r / 8)]++;
      histogram.g[Math.floor(g / 8)]++;
      histogram.b[Math.floor(b / 8)]++;

      // HSV histogram
      const hsv = this.rgbToHsv(r, g, b);
      histogram.hsv[Math.floor(hsv.h / (360 / bins))]++;
      histogram.hsv[bins + Math.floor(hsv.s * (bins - 1))]++;
      histogram.hsv[2 * bins + Math.floor(hsv.v * (bins - 1))]++;
    }

    // Normalize histograms
    const totalPixels = imageData.data.length / 4;
    return [
      ...histogram.r.map(val => val / totalPixels),
      ...histogram.g.map(val => val / totalPixels),
      ...histogram.b.map(val => val / totalPixels),
      ...histogram.hsv.map(val => val / totalPixels)
    ];
  }

  // Extract texture features using Local Binary Patterns
  private extractTextureFeatures(imageData: ImageData): number[] {
    const { width, height } = imageData;
    const grayscale = this.convertToGrayscale(imageData);
    const lbpHistogram = new Array(256).fill(0);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const center = grayscale[y * width + x];
        let lbpValue = 0;

        // 8-neighbor LBP
        const neighbors = [
          [-1, -1], [-1, 0], [-1, 1],
          [0, 1], [1, 1], [1, 0],
          [1, -1], [0, -1]
        ];

        neighbors.forEach(([dx, dy], i) => {
          const neighbor = grayscale[(y + dy) * width + (x + dx)];
          if (neighbor >= center) {
            lbpValue |= (1 << i);
          }
        });

        lbpHistogram[lbpValue]++;
      }
    }

    // Normalize
    const totalPixels = (width - 2) * (height - 2);
    return lbpHistogram.map(val => val / totalPixels);
  }

  // Extract shape features using contour analysis
  private extractShapeFeatures(imageData: ImageData): number[] {
    const edges = this.detectEdges(imageData);
    const contours = this.findContours(edges, imageData.width, imageData.height);
    
    if (contours.length === 0) {
      return new Array(10).fill(0);
    }

    const largestContour = contours.reduce((max, contour) => 
      contour.length > max.length ? contour : max
    );

    return [
      largestContour.length, // Perimeter
      this.calculateArea(largestContour), // Area
      this.calculateCircularity(largestContour), // Circularity
      this.calculateAspectRatio(largestContour), // Aspect ratio
      this.calculateSolidity(largestContour), // Solidity
      this.calculateExtent(largestContour), // Extent
      this.calculateCompactness(largestContour), // Compactness
      this.calculateConvexity(largestContour), // Convexity
      this.calculateEccentricity(largestContour), // Eccentricity
      this.calculateOrientation(largestContour) // Orientation
    ];
  }

  // Extract edge features using Sobel operator
  private extractEdgeFeatures(imageData: ImageData): number[] {
    const { width, height } = imageData;
    const grayscale = this.convertToGrayscale(imageData);
    const sobelX = [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]];
    const sobelY = [[-1, -2, -1], [0, 0, 0], [1, 2, 1]];
    
    const edgeMagnitudes: number[] = [];
    const edgeDirections: number[] = [];

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        let gx = 0, gy = 0;

        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const pixel = grayscale[(y + ky) * width + (x + kx)];
            gx += pixel * sobelX[ky + 1][kx + 1];
            gy += pixel * sobelY[ky + 1][kx + 1];
          }
        }

        const magnitude = Math.sqrt(gx * gx + gy * gy);
        const direction = Math.atan2(gy, gx);

        edgeMagnitudes.push(magnitude);
        edgeDirections.push(direction);
      }
    }

    // Create edge histogram
    const magnitudeHist = new Array(32).fill(0);
    const directionHist = new Array(16).fill(0);

    edgeMagnitudes.forEach(mag => {
      const bin = Math.min(31, Math.floor(mag / 8));
      magnitudeHist[bin]++;
    });

    edgeDirections.forEach(dir => {
      const normalizedDir = (dir + Math.PI) / (2 * Math.PI);
      const bin = Math.floor(normalizedDir * 16);
      directionHist[bin]++;
    });

    const totalEdges = edgeMagnitudes.length;
    return [
      ...magnitudeHist.map(val => val / totalEdges),
      ...directionHist.map(val => val / totalEdges)
    ];
  }

  // Extract spatial features
  private extractSpatialFeatures(imageData: ImageData): number[] {
    const { width, height } = imageData;
    const centerX = width / 2;
    const centerY = height / 2;
    
    // Divide image into regions and calculate statistics
    const regions = 4; // 2x2 grid
    const regionWidth = width / 2;
    const regionHeight = height / 2;
    const spatialFeatures: number[] = [];

    for (let ry = 0; ry < 2; ry++) {
      for (let rx = 0; rx < 2; rx++) {
        const startX = rx * regionWidth;
        const startY = ry * regionHeight;
        const endX = startX + regionWidth;
        const endY = startY + regionHeight;

        let sumR = 0, sumG = 0, sumB = 0, count = 0;

        for (let y = startY; y < endY; y++) {
          for (let x = startX; x < endX; x++) {
            const idx = (y * width + x) * 4;
            sumR += imageData.data[idx];
            sumG += imageData.data[idx + 1];
            sumB += imageData.data[idx + 2];
            count++;
          }
        }

        spatialFeatures.push(
          sumR / count / 255, // Average R in region
          sumG / count / 255, // Average G in region
          sumB / count / 255  // Average B in region
        );
      }
    }

    return spatialFeatures;
  }

  // Helper methods
  private convertToGrayscale(imageData: ImageData): number[] {
    const grayscale: number[] = [];
    for (let i = 0; i < imageData.data.length; i += 4) {
      const gray = 0.299 * imageData.data[i] + 0.587 * imageData.data[i + 1] + 0.114 * imageData.data[i + 2];
      grayscale.push(gray);
    }
    return grayscale;
  }

  private rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;

    let h = 0;
    if (diff !== 0) {
      if (max === r) h = ((g - b) / diff) % 6;
      else if (max === g) h = (b - r) / diff + 2;
      else h = (r - g) / diff + 4;
    }
    h = (h * 60 + 360) % 360;

    const s = max === 0 ? 0 : diff / max;
    const v = max;

    return { h, s, v };
  }

  private detectEdges(imageData: ImageData): number[] {
    const { width, height } = imageData;
    const grayscale = this.convertToGrayscale(imageData);
    const edges = new Array(width * height).fill(0);

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const gx = grayscale[y * width + x + 1] - grayscale[y * width + x - 1];
        const gy = grayscale[(y + 1) * width + x] - grayscale[(y - 1) * width + x];
        edges[y * width + x] = Math.sqrt(gx * gx + gy * gy) > 50 ? 1 : 0;
      }
    }

    return edges;
  }

  private findContours(edges: number[], width: number, height: number): number[][][] {
    // Simplified contour detection
    const contours: number[][][] = [];
    const visited = new Array(width * height).fill(false);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (edges[idx] && !visited[idx]) {
          const contour = this.traceContour(edges, visited, x, y, width, height);
          if (contour.length > 10) {
            contours.push(contour);
          }
        }
      }
    }

    return contours;
  }

  private traceContour(edges: number[], visited: boolean[], startX: number, startY: number, width: number, height: number): number[][] {
    const contour: number[][] = [];
    const stack: number[][] = [[startX, startY]];

    while (stack.length > 0) {
      const [x, y] = stack.pop()!;
      const idx = y * width + x;

      if (x < 0 || x >= width || y < 0 || y >= height || visited[idx] || !edges[idx]) {
        continue;
      }

      visited[idx] = true;
      contour.push([x, y]);

      // Add 8-connected neighbors
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx !== 0 || dy !== 0) {
            stack.push([x + dx, y + dy]);
          }
        }
      }
    }

    return contour;
  }

  // Shape analysis helper methods
  private calculateArea(contour: number[][]): number {
    let area = 0;
    for (let i = 0; i < contour.length; i++) {
      const j = (i + 1) % contour.length;
      area += contour[i][0] * contour[j][1] - contour[j][0] * contour[i][1];
    }
    return Math.abs(area) / 2;
  }

  private calculateCircularity(contour: number[][]): number {
    const area = this.calculateArea(contour);
    const perimeter = contour.length;
    return (4 * Math.PI * area) / (perimeter * perimeter);
  }

  private calculateAspectRatio(contour: number[][]): number {
    const xs = contour.map(p => p[0]);
    const ys = contour.map(p => p[1]);
    const width = Math.max(...xs) - Math.min(...xs);
    const height = Math.max(...ys) - Math.min(...ys);
    return width / height;
  }

  private calculateSolidity(contour: number[][]): number {
    const area = this.calculateArea(contour);
    const convexArea = this.calculateArea(this.convexHull(contour));
    return area / convexArea;
  }

  private calculateExtent(contour: number[][]): number {
    const area = this.calculateArea(contour);
    const xs = contour.map(p => p[0]);
    const ys = contour.map(p => p[1]);
    const boundingArea = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    return area / boundingArea;
  }

  private calculateCompactness(contour: number[][]): number {
    const area = this.calculateArea(contour);
    const perimeter = contour.length;
    return (perimeter * perimeter) / area;
  }

  private calculateConvexity(contour: number[][]): number {
    const perimeter = contour.length;
    const convexPerimeter = this.convexHull(contour).length;
    return convexPerimeter / perimeter;
  }

  private calculateEccentricity(contour: number[][]): number {
    // Simplified eccentricity calculation
    const xs = contour.map(p => p[0]);
    const ys = contour.map(p => p[1]);
    const width = Math.max(...xs) - Math.min(...xs);
    const height = Math.max(...ys) - Math.min(...ys);
    const a = Math.max(width, height) / 2;
    const b = Math.min(width, height) / 2;
    return Math.sqrt(1 - (b * b) / (a * a));
  }

  private calculateOrientation(contour: number[][]): number {
    const xs = contour.map(p => p[0]);
    const ys = contour.map(p => p[1]);
    const centerX = xs.reduce((sum, x) => sum + x, 0) / xs.length;
    const centerY = ys.reduce((sum, y) => sum + y, 0) / ys.length;
    
    let sumXY = 0, sumX2 = 0, sumY2 = 0;
    contour.forEach(([x, y]) => {
      const dx = x - centerX;
      const dy = y - centerY;
      sumXY += dx * dy;
      sumX2 += dx * dx;
      sumY2 += dy * dy;
    });

    return 0.5 * Math.atan2(2 * sumXY, sumX2 - sumY2);
  }

  private convexHull(points: number[][]): number[][] {
    // Graham scan algorithm
    if (points.length < 3) return points;

    // Find bottom-most point
    let bottom = points[0];
    for (const point of points) {
      if (point[1] < bottom[1] || (point[1] === bottom[1] && point[0] < bottom[0])) {
        bottom = point;
      }
    }

    // Sort by polar angle
    const sorted = points
      .filter(p => p !== bottom)
      .sort((a, b) => {
        const angleA = Math.atan2(a[1] - bottom[1], a[0] - bottom[0]);
        const angleB = Math.atan2(b[1] - bottom[1], b[0] - bottom[0]);
        return angleA - angleB;
      });

    const hull = [bottom, ...sorted.slice(0, 2)];

    for (let i = 2; i < sorted.length; i++) {
      while (hull.length > 1 && this.crossProduct(hull[hull.length - 2], hull[hull.length - 1], sorted[i]) <= 0) {
        hull.pop();
      }
      hull.push(sorted[i]);
    }

    return hull;
  }

  private crossProduct(o: number[], a: number[], b: number[]): number {
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  }
}

// Integrated LDA-PCA Medicine Classifier
export class LDAPCAMedicineClassifier {
  private pca: PCAAnalyzer;
  private lda: LDAClassifier;
  private featureExtractor: MedicineFeatureExtractor;
  private isTrained = false;

  constructor(pcaComponents: number = 50) {
    this.pca = new PCAAnalyzer(pcaComponents);
    this.lda = new LDAClassifier();
    this.featureExtractor = new MedicineFeatureExtractor();
  }

  // Train the classifier with medicine images
  async train(images: File[], labels: string[]): Promise<void> {
    const allFeatures: number[][] = [];

    // Extract features from all images
    for (const image of images) {
      const features = await this.extractImageFeatures(image);
      allFeatures.push(features);
    }

    // Apply PCA for dimensionality reduction
    this.pca.fit(allFeatures);
    const reducedFeatures = allFeatures.map(features => this.pca.transform(features).reducedFeatures);

    // Train LDA classifier
    this.lda.fit(reducedFeatures, labels);
    this.isTrained = true;
  }

  // Classify a medicine image
  async classify(imageFile: File): Promise<{
    prediction: string;
    confidence: number;
    pcaResult: PCAResult;
    ldaResult: LDAResult;
    features: MedicineFeatures;
  }> {
    if (!this.isTrained) {
      throw new Error('Classifier must be trained before classification');
    }

    // Extract features
    const features = await this.extractImageFeatures(imageFile);
    
    // Apply PCA transformation
    const pcaResult = this.pca.transform(features);
    
    // Apply LDA classification
    const ldaResult = this.lda.classify(pcaResult.reducedFeatures);

    // Extract detailed features for analysis
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();

    return new Promise((resolve) => {
      img.onload = () => {
        canvas.width = 224;
        canvas.height = 224;
        ctx.drawImage(img, 0, 0, 224, 224);
        const imageData = ctx.getImageData(0, 0, 224, 224);
        const detailedFeatures = this.featureExtractor.extractFeatures(imageData);

        resolve({
          prediction: ldaResult.predictedClass,
          confidence: ldaResult.classificationScore,
          pcaResult,
          ldaResult,
          features: detailedFeatures
        });
      };
      img.src = URL.createObjectURL(imageFile);
    });
  }

  private async extractImageFeatures(imageFile: File): Promise<number[]> {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();

      img.onload = () => {
        canvas.width = 224;
        canvas.height = 224;
        ctx.drawImage(img, 0, 0, 224, 224);
        const imageData = ctx.getImageData(0, 0, 224, 224);
        
        const medicineFeatures = this.featureExtractor.extractFeatures(imageData);
        
        // Combine all features into a single vector
        const combinedFeatures = [
          ...medicineFeatures.colorHistogram,
          ...medicineFeatures.textureFeatures,
          ...medicineFeatures.shapeFeatures,
          ...medicineFeatures.edgeFeatures,
          ...medicineFeatures.spatialFeatures
        ];

        resolve(combinedFeatures);
      };

      img.src = URL.createObjectURL(imageFile);
    });
  }
}