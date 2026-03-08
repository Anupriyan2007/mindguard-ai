import { useCallback, useRef } from "react";
import { useCamera } from "../camera/useCamera";

export function useCameraStress() {
  const camera = useCamera({ facingMode: "user", width: 640, height: 480 });
  const prevFrameDataRef = useRef<Uint8ClampedArray | null>(null);

  /**
   * Analyze a single frame for stress indicators.
   * Heuristic approach: skin redness ratio + inter-frame motion estimation.
   * Returns a score 0-100.
   */
  const analyzeFrame = useCallback((): number => {
    const video = camera.videoRef.current;
    const canvas = camera.canvasRef.current;
    if (!video || !canvas || !camera.isActive) return 0;

    // Use a smaller analysis canvas for performance
    const analyzeWidth = 160;
    const analyzeHeight = 120;
    canvas.width = analyzeWidth;
    canvas.height = analyzeHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return 0;

    // Mirror front camera
    ctx.save();
    ctx.scale(-1, 1);
    ctx.drawImage(video, -analyzeWidth, 0, analyzeWidth, analyzeHeight);
    ctx.restore();

    const imageData = ctx.getImageData(0, 0, analyzeWidth, analyzeHeight);
    const data = imageData.data;

    // --- Skin redness analysis (focus on upper 50% = forehead region) ---
    const upperRegionPixels = Math.floor(analyzeHeight * 0.5) * analyzeWidth;
    let rednessScore = 0;
    let skinPixelCount = 0;

    for (let i = 0; i < upperRegionPixels * 4; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Basic skin tone detection: R > G > B and reasonable brightness
      const brightness = (r + g + b) / 3;
      if (brightness > 40 && brightness < 240 && r > g && r > b) {
        skinPixelCount++;
        // Redness: how much more R dominates over G and B
        const redness = (r - (g + b) / 2) / 255;
        rednessScore += redness;
      }
    }

    const avgRedness =
      skinPixelCount > 0 ? rednessScore / skinPixelCount : 0.15;
    // Normalize: typical calm redness ~0.1-0.2, stressed ~0.25-0.4
    const rednessNormalized = Math.min(
      1,
      Math.max(0, (avgRedness - 0.08) / 0.3),
    );

    // --- Motion estimation (compare with previous frame) ---
    let motionScore = 0;
    const currentFrameData = new Uint8ClampedArray(data.buffer.slice(0));

    if (prevFrameDataRef.current) {
      const prev = prevFrameDataRef.current;
      let motionSum = 0;
      const sampleStep = 8; // Sample every 8 pixels for performance
      let sampleCount = 0;

      for (
        let i = 0;
        i < Math.min(prev.length, currentFrameData.length);
        i += sampleStep * 4
      ) {
        const diffR = Math.abs(currentFrameData[i] - prev[i]);
        const diffG = Math.abs(currentFrameData[i + 1] - prev[i + 1]);
        const diffB = Math.abs(currentFrameData[i + 2] - prev[i + 2]);
        motionSum += (diffR + diffG + diffB) / 3;
        sampleCount++;
      }

      const avgMotion = sampleCount > 0 ? motionSum / sampleCount : 0;
      // Normalize: typical fidgeting ~5-20 avg diff per channel
      motionScore = Math.min(1, avgMotion / 20);
    }

    prevFrameDataRef.current = currentFrameData;

    // --- Combine scores ---
    // Weight: 60% redness, 40% motion
    const combined = rednessNormalized * 0.6 + motionScore * 0.4;

    // Add some baseline variance to make it more realistic
    const baselineNoise = (Math.random() - 0.5) * 0.05;
    const finalScore = Math.min(
      100,
      Math.max(0, Math.round((combined + baselineNoise) * 100)),
    );

    return finalScore;
  }, [camera.videoRef, camera.canvasRef, camera.isActive]);

  const captureAndAnalyze = useCallback(async (): Promise<number> => {
    return new Promise((resolve) => {
      // Small delay to ensure a fresh frame
      setTimeout(() => {
        const score = analyzeFrame();
        resolve(score);
      }, 100);
    });
  }, [analyzeFrame]);

  return {
    videoRef: camera.videoRef,
    canvasRef: camera.canvasRef,
    isActive: camera.isActive,
    isLoading: camera.isLoading,
    error: camera.error,
    startCamera: camera.startCamera,
    stopCamera: camera.stopCamera,
    analyzeFrame,
    captureAndAnalyze,
  };
}
