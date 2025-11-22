import { ShootingScene } from "../types";

const parseTime = (timeStr: string): number => {
  // Extract digits and colons, e.g., "00:05" or "Start 01:20" -> "00:05"
  const clean = timeStr.replace(/[^\d:]/g, '');
  
  if (!clean) return 0;

  const parts = clean.split(':').map(Number);
  
  // Handle different formats
  if (parts.length === 3) {
    // HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    // MM:SS
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 1) {
    // SS
    return parts[0];
  }
  
  return 0;
};

export const extractFrames = async (
  file: File, 
  scenes: ShootingScene[]
): Promise<ShootingScene[]> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const url = URL.createObjectURL(file);
    
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    const updatedScenes = [...scenes];
    let currentSceneIndex = 0;

    const captureFrame = () => {
      if (currentSceneIndex >= updatedScenes.length) {
        // Done
        URL.revokeObjectURL(url);
        video.remove();
        canvas.remove();
        resolve(updatedScenes);
        return;
      }

      const scene = updatedScenes[currentSceneIndex];
      const timeInSeconds = parseTime(scene.time);

      // Seek
      video.currentTime = timeInSeconds;
    };

    video.onloadedmetadata = () => {
      // Set canvas size (scale down for performance/storage)
      // Keep aspect ratio but limit width to 320px
      const scale = 320 / video.videoWidth;
      canvas.width = 320;
      canvas.height = video.videoHeight * scale;
      
      // Start capturing
      captureFrame();
    };

    video.onseeked = () => {
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Get low quality jpeg to save memory
        const base64 = canvas.toDataURL('image/jpeg', 0.7);
        updatedScenes[currentSceneIndex].thumbnail = base64;
      }
      
      currentSceneIndex++;
      captureFrame();
    };

    video.onerror = (e) => {
      console.error("Video load error", e);
      // Determine if we should fail or just return without images
      // For now, resolve with what we have
      resolve(updatedScenes); 
    };

    // Trigger load
    video.load();
  });
};