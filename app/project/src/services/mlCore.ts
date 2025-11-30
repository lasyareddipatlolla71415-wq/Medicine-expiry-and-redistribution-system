// Core ML algorithms for MedGuardians
export class MLCore {
  // Fuzzy string matching for medicine names
  static levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + cost
        );
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  // Similarity score for medicine matching
  static similarity(str1: string, str2: string): number {
    const maxLen = Math.max(str1.length, str2.length);
    if (maxLen === 0) return 1;
    return 1 - this.levenshteinDistance(str1.toLowerCase(), str2.toLowerCase()) / maxLen;
  }

  // K-means clustering for medicine categorization
  static kMeansCluster(data: number[][], k: number, maxIterations = 100): number[][] {
    const centroids = data.slice(0, k);
    
    for (let iter = 0; iter < maxIterations; iter++) {
      const clusters: number[][][] = Array(k).fill(null).map(() => []);
      
      // Assign points to nearest centroid
      data.forEach(point => {
        let minDist = Infinity;
        let cluster = 0;
        
        centroids.forEach((centroid, i) => {
          const dist = this.euclideanDistance(point, centroid);
          if (dist < minDist) {
            minDist = dist;
            cluster = i;
          }
        });
        
        clusters[cluster].push(point);
      });
      
      // Update centroids
      let changed = false;
      clusters.forEach((cluster, i) => {
        if (cluster.length > 0) {
          const newCentroid = this.calculateCentroid(cluster);
          if (this.euclideanDistance(centroids[i], newCentroid) > 0.001) {
            centroids[i] = newCentroid;
            changed = true;
          }
        }
      });
      
      if (!changed) break;
    }
    
    return centroids;
  }

  private static euclideanDistance(a: number[], b: number[]): number {
    return Math.sqrt(a.reduce((sum, val, i) => sum + Math.pow(val - b[i], 2), 0));
  }

  private static calculateCentroid(points: number[][]): number[] {
    const dimensions = points[0].length;
    const centroid = new Array(dimensions).fill(0);
    
    points.forEach(point => {
      point.forEach((val, i) => centroid[i] += val);
    });
    
    return centroid.map(val => val / points.length);
  }

  // Collaborative filtering for medicine recommendations
  static collaborativeFiltering(userMedicineMatrix: number[][], userId: number, k = 5): number[] {
    const similarities: [number, number][] = [];
    
    // Calculate user similarities
    for (let i = 0; i < userMedicineMatrix.length; i++) {
      if (i !== userId) {
        const sim = this.cosineSimilarity(userMedicineMatrix[userId], userMedicineMatrix[i]);
        similarities.push([i, sim]);
      }
    }
    
    // Get top k similar users
    similarities.sort((a, b) => b[1] - a[1]);
    const topUsers = similarities.slice(0, k);
    
    // Generate recommendations
    const recommendations = new Array(userMedicineMatrix[0].length).fill(0);
    let totalSim = 0;
    
    topUsers.forEach(([userIdx, sim]) => {
      totalSim += sim;
      userMedicineMatrix[userIdx].forEach((rating, medicineIdx) => {
        if (userMedicineMatrix[userId][medicineIdx] === 0) {
          recommendations[medicineIdx] += sim * rating;
        }
      });
    });
    
    return recommendations.map(score => totalSim > 0 ? score / totalSim : 0);
  }

  private static cosineSimilarity(a: number[], b: number[]): number {
    const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    
    return magnitudeA && magnitudeB ? dotProduct / (magnitudeA * magnitudeB) : 0;
  }

  // Time series forecasting for demand prediction
  static simpleMovingAverage(data: number[], window: number): number[] {
    const result: number[] = [];
    for (let i = window - 1; i < data.length; i++) {
      const sum = data.slice(i - window + 1, i + 1).reduce((a, b) => a + b, 0);
      result.push(sum / window);
    }
    return result;
  }

  // Exponential smoothing for trend analysis
  static exponentialSmoothing(data: number[], alpha = 0.3): number[] {
    const result = [data[0]];
    for (let i = 1; i < data.length; i++) {
      result.push(alpha * data[i] + (1 - alpha) * result[i - 1]);
    }
    return result;
  }
}