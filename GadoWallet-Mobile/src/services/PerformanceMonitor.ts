import {Platform, InteractionManager, Dimensions} from 'react-native';

interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

interface AnimationMetric {
  component: string;
  animationType: string;
  duration: number;
  fps: number;
  startTime: number;
}

interface LoadingMetric {
  screen: string;
  loadType: 'initial' | 'refresh' | 'pagination';
  startTime: number;
  endTime: number;
  duration: number;
  success: boolean;
  errorMessage?: string;
}

class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: PerformanceMetric[] = [];
  private animationMetrics: AnimationMetric[] = [];
  private loadingMetrics: LoadingMetric[] = [];
  private activeMetrics: Map<string, number> = new Map();
  private frameDropThreshold = 16.67; // 60fps threshold

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  // General performance timing
  public startTiming(name: string, metadata?: Record<string, any>): void {
    const startTime = Date.now();
    this.activeMetrics.set(name, startTime);
    
    if (metadata) {
      this.metrics.push({
        name,
        startTime,
        metadata,
      });
    }
  }

  public endTiming(name: string): number | null {
    const startTime = this.activeMetrics.get(name);
    if (!startTime) {
      console.warn(`Performance timing "${name}" was not started`);
      return null;
    }

    const endTime = Date.now();
    const duration = endTime - startTime;
    
    // Update or create metric
    const existingMetric = this.metrics.find(m => m.name === name && m.startTime === startTime);
    if (existingMetric) {
      existingMetric.endTime = endTime;
      existingMetric.duration = duration;
    } else {
      this.metrics.push({
        name,
        startTime,
        endTime,
        duration,
      });
    }

    this.activeMetrics.delete(name);
    
    // Log if duration is significant
    if (duration > 100) {
      console.log(`⚡ Performance: ${name} took ${duration}ms`);
    }
    
    return duration;
  }

  // Screen loading performance
  public trackScreenLoad(
    screen: string,
    loadType: 'initial' | 'refresh' | 'pagination' = 'initial'
  ): {
    finish: (success: boolean, errorMessage?: string) => void;
  } {
    const startTime = Date.now();
    const timingName = `screen_load_${screen}_${loadType}`;
    
    this.startTiming(timingName, {screen, loadType});

    return {
      finish: (success: boolean, errorMessage?: string) => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        this.endTiming(timingName);
        
        this.loadingMetrics.push({
          screen,
          loadType,
          startTime,
          endTime,
          duration,
          success,
          errorMessage,
        });

        // Log performance
        const status = success ? '✅' : '❌';
        console.log(`${status} Screen Load: ${screen} (${loadType}) - ${duration}ms`);
        
        if (!success && errorMessage) {
          console.error(`Screen load failed: ${errorMessage}`);
        }
      },
    };
  }

  // Animation performance
  public trackAnimation(
    component: string,
    animationType: string,
    expectedDuration: number
  ): {
    finish: () => void;
  } {
    const startTime = Date.now();
    let frameCount = 0;
    let lastFrameTime = startTime;

    const frameCallback = () => {
      const currentTime = Date.now();
      const frameDuration = currentTime - lastFrameTime;
      
      if (frameDuration > this.frameDropThreshold) {
        frameCount++;
      }
      
      lastFrameTime = currentTime;
    };

    // Start frame monitoring
    const intervalId = setInterval(frameCallback, 16); // ~60fps

    return {
      finish: () => {
        clearInterval(intervalId);
        const endTime = Date.now();
        const actualDuration = endTime - startTime;
        const estimatedFps = 1000 / ((actualDuration) / (actualDuration / 16.67));

        this.animationMetrics.push({
          component,
          animationType,
          duration: actualDuration,
          fps: Math.round(estimatedFps),
          startTime,
        });

        // Log if performance is poor
        if (estimatedFps < 50) {
          console.warn(`🐌 Animation Performance: ${component} ${animationType} - ${Math.round(estimatedFps)}fps`);
        } else {
          console.log(`🚀 Animation Performance: ${component} ${animationType} - ${Math.round(estimatedFps)}fps`);
        }
      },
    };
  }

  // Memory usage tracking
  public trackMemoryUsage(context: string): void {
    if (__DEV__) {
      // Use InteractionManager to avoid blocking main thread
      InteractionManager.runAfterInteractions(() => {
        const memory = (performance as any).memory;
        if (memory) {
          const usedJSHeapSize = Math.round(memory.usedJSHeapSize / 1024 / 1024);
          const totalJSHeapSize = Math.round(memory.totalJSHeapSize / 1024 / 1024);
          
          console.log(`🧠 Memory Usage (${context}): ${usedJSHeapSize}MB / ${totalJSHeapSize}MB`);
          
          // Warn if memory usage is high
          if (usedJSHeapSize > 50) {
            console.warn(`⚠️ High memory usage detected: ${usedJSHeapSize}MB`);
          }
        }
      });
    }
  }

  // Bundle size analysis
  public getDeviceInfo(): {
    platform: string;
    screenDimensions: {width: number; height: number};
    pixelRatio: number;
  } {
    const {width, height} = Dimensions.get('window');
    const pixelRatio = Dimensions.get('window').scale;

    return {
      platform: Platform.OS,
      screenDimensions: {width, height},
      pixelRatio,
    };
  }

  // Performance report generation
  public generateReport(): {
    summary: {
      totalMetrics: number;
      averageLoadTime: number;
      slowestOperations: PerformanceMetric[];
      animationPerformance: {
        averageFps: number;
        poorPerformanceCount: number;
      };
    };
    detailed: {
      metrics: PerformanceMetric[];
      animations: AnimationMetric[];
      loadings: LoadingMetric[];
    };
  } {
    const completedMetrics = this.metrics.filter(m => m.duration !== undefined);
    const averageLoadTime = completedMetrics.length > 0 
      ? completedMetrics.reduce((sum, m) => sum + (m.duration || 0), 0) / completedMetrics.length
      : 0;

    const slowestOperations = completedMetrics
      .sort((a, b) => (b.duration || 0) - (a.duration || 0))
      .slice(0, 5);

    const averageFps = this.animationMetrics.length > 0
      ? this.animationMetrics.reduce((sum, m) => sum + m.fps, 0) / this.animationMetrics.length
      : 0;

    const poorPerformanceCount = this.animationMetrics.filter(m => m.fps < 50).length;

    return {
      summary: {
        totalMetrics: completedMetrics.length,
        averageLoadTime: Math.round(averageLoadTime),
        slowestOperations,
        animationPerformance: {
          averageFps: Math.round(averageFps),
          poorPerformanceCount,
        },
      },
      detailed: {
        metrics: this.metrics,
        animations: this.animationMetrics,
        loadings: this.loadingMetrics,
      },
    };
  }

  // Clear metrics (useful for testing)
  public clearMetrics(): void {
    this.metrics = [];
    this.animationMetrics = [];
    this.loadingMetrics = [];
    this.activeMetrics.clear();
  }

  // Export metrics for analytics
  public exportMetrics(): string {
    const report = this.generateReport();
    return JSON.stringify(report, null, 2);
  }
}

// Hook for component-level performance tracking
export const usePerformanceTracking = () => {
  const monitor = PerformanceMonitor.getInstance();

  const trackScreenLoad = (screenName: string, loadType?: 'initial' | 'refresh' | 'pagination') => {
    return monitor.trackScreenLoad(screenName, loadType);
  };

  const trackAnimation = (component: string, animationType: string, expectedDuration: number) => {
    return monitor.trackAnimation(component, animationType, expectedDuration);
  };

  const trackTiming = (name: string) => {
    monitor.startTiming(name);
    return () => monitor.endTiming(name);
  };

  const trackMemory = (context: string) => {
    monitor.trackMemoryUsage(context);
  };

  return {
    trackScreenLoad,
    trackAnimation,
    trackTiming,
    trackMemory,
    getReport: () => monitor.generateReport(),
    exportMetrics: () => monitor.exportMetrics(),
  };
};

export default PerformanceMonitor;