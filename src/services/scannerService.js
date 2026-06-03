import config from '../config/api';

/**
 * Scanner service — handles edge detection and document extraction
 * using canvas-based image processing.
 *
 * Uses a simplified edge detection approach that works without OpenCV
 * for initial implementation. Can be upgraded to jscanify/OpenCV later.
 */

/**
 * Detects document edges in a video frame using canvas analysis.
 * Returns corner points if a document-like rectangle is found.
 *
 * @param {HTMLVideoElement} video
 * @param {HTMLCanvasElement} workCanvas - Off-screen canvas for processing
 * @returns {{ detected: boolean, confidence: 'none'|'partial'|'ready', corners: Array|null }}
 */
export function detectEdges(video, workCanvas) {
  const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { detected: false, confidence: 'none', corners: null };

  const w = 320; // Process at low resolution for performance
  const h = Math.round(w * (video.videoHeight / video.videoWidth));
  workCanvas.width = w;
  workCanvas.height = h;

  ctx.drawImage(video, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const { data } = imageData;

  // Convert to grayscale and find edge pixels using simple gradient detection
  const gray = new Uint8Array(w * h);
  for (let i = 0; i < data.length; i += 4) {
    gray[i / 4] = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  }

  // Sobel-like edge magnitude
  const edges = new Uint8Array(w * h);
  let edgeCount = 0;
  const threshold = 40;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx = Math.abs(
        -gray[(y - 1) * w + (x - 1)] + gray[(y - 1) * w + (x + 1)]
        - 2 * gray[y * w + (x - 1)] + 2 * gray[y * w + (x + 1)]
        - gray[(y + 1) * w + (x - 1)] + gray[(y + 1) * w + (x + 1)]
      );
      const gy = Math.abs(
        -gray[(y - 1) * w + (x - 1)] - 2 * gray[(y - 1) * w + x] - gray[(y - 1) * w + (x + 1)]
        + gray[(y + 1) * w + (x - 1)] + 2 * gray[(y + 1) * w + x] + gray[(y + 1) * w + (x + 1)]
      );
      const magnitude = gx + gy;
      if (magnitude > threshold) {
        edges[idx] = 255;
        edgeCount++;
      }
    }
  }

  // Estimate document detection confidence based on edge density
  const edgeRatio = edgeCount / (w * h);

  // Try to find a rectangular contour (simplified)
  const rect = findLargestRect(edges, w, h);

  if (rect && rect.area > (w * h * 0.15)) {
    const scaleX = video.videoWidth / w;
    const scaleY = video.videoHeight / h;
    const corners = rect.corners.map(([x, y]) => [
      Math.round(x * scaleX),
      Math.round(y * scaleY),
    ]);

    const confidence = rect.area > (w * h * 0.25) ? 'ready' : 'partial';
    return { detected: true, confidence, corners };
  }

  if (edgeRatio > 0.05) {
    return { detected: false, confidence: 'partial', corners: null };
  }

  return { detected: false, confidence: 'none', corners: null };
}

/**
 * Finds the largest rectangular region in an edge map.
 * Uses a simplified scan approach.
 */
function findLargestRect(edges, w, h) {
  // Scan borders to find approximate document corners
  const margin = Math.round(w * 0.05);
  let minX = w, maxX = 0, minY = h, maxY = 0;
  let borderEdges = 0;

  // Scan top/bottom borders
  for (let x = margin; x < w - margin; x++) {
    for (let y = margin; y < h / 3; y++) {
      if (edges[y * w + x]) { minY = Math.min(minY, y); borderEdges++; break; }
    }
    for (let y = h - margin - 1; y > (2 * h) / 3; y--) {
      if (edges[y * w + x]) { maxY = Math.max(maxY, y); borderEdges++; break; }
    }
  }

  // Scan left/right borders
  for (let y = margin; y < h - margin; y++) {
    for (let x = margin; x < w / 3; x++) {
      if (edges[y * w + x]) { minX = Math.min(minX, x); borderEdges++; break; }
    }
    for (let x = w - margin - 1; x > (2 * w) / 3; x--) {
      if (edges[y * w + x]) { maxX = Math.max(maxX, x); borderEdges++; break; }
    }
  }

  if (borderEdges < 20 || maxX <= minX || maxY <= minY) {
    return null;
  }

  const area = (maxX - minX) * (maxY - minY);
  return {
    area,
    corners: [
      [minX, minY], // top-left
      [maxX, minY], // top-right
      [maxX, maxY], // bottom-right
      [minX, maxY], // bottom-left
    ],
  };
}

/**
 * Extracts and perspective-corrects the document from the video frame.
 * @param {HTMLVideoElement|HTMLCanvasElement} source
 * @param {Array<[number,number]>} corners - Four corner points
 * @returns {HTMLCanvasElement}
 */
export function extractDocument(source, corners) {
  const srcW = source.videoWidth || source.width;
  const srcH = source.videoHeight || source.height;

  // Calculate output dimensions from corners
  const topWidth = Math.hypot(corners[1][0] - corners[0][0], corners[1][1] - corners[0][1]);
  const bottomWidth = Math.hypot(corners[2][0] - corners[3][0], corners[2][1] - corners[3][1]);
  const leftHeight = Math.hypot(corners[3][0] - corners[0][0], corners[3][1] - corners[0][1]);
  const rightHeight = Math.hypot(corners[2][0] - corners[1][0], corners[2][1] - corners[1][1]);

  let outW = Math.round(Math.max(topWidth, bottomWidth));
  let outH = Math.round(Math.max(leftHeight, rightHeight));

  // Ensure minimum dimensions
  outW = Math.max(outW, 200);
  outH = Math.max(outH, 200);

  // Limit to configured max
  if (outW > config.scanner.maxImageWidth) {
    const ratio = config.scanner.maxImageWidth / outW;
    outW = config.scanner.maxImageWidth;
    outH = Math.round(outH * ratio);
  }

  // For the basic implementation, crop the bounding box area
  // A full perspective transform would use OpenCV's warpPerspective
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;

  const ctx = canvas.getContext('2d');

  // Source bounding box
  const sx = Math.min(...corners.map((c) => c[0]));
  const sy = Math.min(...corners.map((c) => c[1]));
  const sw = Math.max(...corners.map((c) => c[0])) - sx;
  const sh = Math.max(...corners.map((c) => c[1])) - sy;

  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, outW, outH);

  return canvas;
}

/**
 * Captures the full frame from a video element.
 * @param {HTMLVideoElement} video
 * @returns {HTMLCanvasElement}
 */
export function captureFrame(video) {
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0);

  return canvas;
}
