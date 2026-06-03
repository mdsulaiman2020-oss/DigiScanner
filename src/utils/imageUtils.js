import config from '../config/api';

/**
 * Applies brightness and contrast adjustments to an image on a canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {HTMLImageElement|HTMLCanvasElement|ImageBitmap} source
 * @param {{ brightness: number, contrast: number }} options - values from -100 to 100
 */
export function applyFilters(canvas, source, { brightness = 0, contrast = 0 }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = source.width || source.naturalWidth;
  canvas.height = source.height || source.naturalHeight;

  // Convert -100..100 range to CSS filter values
  const brightnessVal = 1 + brightness / 100;
  const contrastVal = 1 + contrast / 100;

  ctx.filter = `brightness(${brightnessVal}) contrast(${contrastVal})`;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  ctx.filter = 'none';
}

/**
 * Applies a sharpening convolution kernel to canvas pixel data.
 * @param {HTMLCanvasElement} canvas
 * @param {number} amount - 0 to 100
 */
export function applySharpen(canvas, amount) {
  if (amount <= 0) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width, height } = canvas;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const copy = new Uint8ClampedArray(data);

  const factor = amount / 100;

  // Sharpen kernel
  const kernel = [
    0, -factor, 0,
    -factor, 1 + 4 * factor, -factor,
    0, -factor, 0,
  ];

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) {
        const i = (y * width + x) * 4 + c;
        data[i] =
          kernel[0] * copy[((y - 1) * width + (x - 1)) * 4 + c] +
          kernel[1] * copy[((y - 1) * width + x) * 4 + c] +
          kernel[2] * copy[((y - 1) * width + (x + 1)) * 4 + c] +
          kernel[3] * copy[(y * width + (x - 1)) * 4 + c] +
          kernel[4] * copy[(y * width + x) * 4 + c] +
          kernel[5] * copy[(y * width + (x + 1)) * 4 + c] +
          kernel[6] * copy[((y + 1) * width + (x - 1)) * 4 + c] +
          kernel[7] * copy[((y + 1) * width + x) * 4 + c] +
          kernel[8] * copy[((y + 1) * width + (x + 1)) * 4 + c];
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Converts a canvas to an optimized JPEG blob.
 * @param {HTMLCanvasElement} canvas
 * @param {number} quality - 0 to 1
 * @returns {Promise<Blob>}
 */
export function canvasToBlob(canvas, quality = config.scanner.imageQuality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to convert canvas to blob'));
      },
      'image/jpeg',
      quality
    );
  });
}

/**
 * Resizes an image to fit within max dimensions while maintaining aspect ratio.
 * @param {HTMLImageElement|HTMLCanvasElement} source
 * @param {number} maxWidth
 * @param {number} maxHeight
 * @returns {HTMLCanvasElement}
 */
export function resizeImage(source, maxWidth = config.scanner.maxImageWidth, maxHeight = config.scanner.maxImageHeight) {
  const srcW = source.width || source.naturalWidth;
  const srcH = source.height || source.naturalHeight;

  let targetW = srcW;
  let targetH = srcH;

  if (srcW > maxWidth || srcH > maxHeight) {
    const ratio = Math.min(maxWidth / srcW, maxHeight / srcH);
    targetW = Math.round(srcW * ratio);
    targetH = Math.round(srcH * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, targetW, targetH);

  return canvas;
}

/**
 * Loads an image from a blob URL.
 * @param {string} src - Image source URL
 * @returns {Promise<HTMLImageElement>}
 */
export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

/**
 * Creates a thumbnail from a canvas/image.
 * @param {HTMLCanvasElement|HTMLImageElement} source
 * @param {number} maxDim - Maximum dimension for thumbnail
 * @returns {string} Data URL for thumbnail
 */
export function createThumbnail(source, maxDim = 200) {
  const srcW = source.width || source.naturalWidth;
  const srcH = source.height || source.naturalHeight;
  const ratio = Math.min(maxDim / srcW, maxDim / srcH);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(srcW * ratio);
  canvas.height = Math.round(srcH * ratio);

  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', 0.6);
}

/**
 * Rotates a canvas image by the given degrees (90, 180, 270).
 * @param {HTMLCanvasElement} sourceCanvas
 * @param {number} degrees
 * @returns {HTMLCanvasElement}
 */
export function rotateCanvas(sourceCanvas, degrees) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (degrees === 90 || degrees === 270) {
    canvas.width = sourceCanvas.height;
    canvas.height = sourceCanvas.width;
  } else {
    canvas.width = sourceCanvas.width;
    canvas.height = sourceCanvas.height;
  }

  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.drawImage(sourceCanvas, -sourceCanvas.width / 2, -sourceCanvas.height / 2);

  return canvas;
}
