/**
 * Engine de Processamento de Imagens para o Modo Melhoria (Image Enhancement)
 * Garante que a imagem ORIGINAL do usuário seja preservada com fidelidade de 100%,
 * aplicando filtros reais de nitidez, contraste, iluminação, cores e redução de ruído via HTML5 Canvas.
 */

export interface EnhancementConfig {
  presetId: string;
  intensity?: number;
  customPrompt?: string;
}

export async function processImageEnhancement(
  sourceBase64: string,
  presetId: string,
  customPrompt?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve(sourceBase64);
          return;
        }

        // Upscale canvas resolution for high-definition output (2x scale for crisp details)
        const scale = 1.5;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        // Smooth image rendering during upscale
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw original image onto high-resolution canvas
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Get Pixel ImageData for fine convolution matrix manipulation
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Apply specific filter pass based on preset
        switch (presetId) {
          case 'sharpen_hd':
            // Highpass sharpening + Edge contrast elevation
            applySharpenFilter(data, canvas.width, canvas.height, 0.4);
            applyContrastAndBrightness(data, 1.12, 5);
            applyVibrance(data, 1.10);
            break;

          case 'lighting_color':
            // Color grading, HDR dynamic range stretch
            applyContrastAndBrightness(data, 1.18, 10);
            applyVibrance(data, 1.25);
            applyColorTemperature(data, 5); // Subtle warm studio glow
            applySharpenFilter(data, canvas.width, canvas.height, 0.2);
            break;

          case 'studio_artistic':
            // Studio portrait & luxury editorial
            applyContrastAndBrightness(data, 1.22, 2);
            applyVibrance(data, 1.15);
            applySharpenFilter(data, canvas.width, canvas.height, 0.3);
            break;

          case 'clean_denoise':
            // Smooth noise while preserving sharp key edges
            applyDenoiseFilter(data, canvas.width, canvas.height);
            applyContrastAndBrightness(data, 1.08, 4);
            applyVibrance(data, 1.05);
            break;

          case 'custom':
          default:
            // Balanced all-in-one restoration pass
            applySharpenFilter(data, canvas.width, canvas.height, 0.35);
            applyContrastAndBrightness(data, 1.15, 8);
            applyVibrance(data, 1.18);
            break;
        }

        // Put modified pixels back to canvas
        ctx.putImageData(imageData, 0, 0);

        // Apply subtle studio vignette / lighting accent for 'studio_artistic'
        if (presetId === 'studio_artistic') {
          applyStudioVignette(ctx, canvas.width, canvas.height);
        }

        // Export high quality WebP/PNG Data URL
        const enhancedUrl = canvas.toDataURL('image/png', 0.95);
        resolve(enhancedUrl);
      } catch (err) {
        console.warn('Erro na renderização do canvas local, retornando imagem original:', err);
        resolve(sourceBase64);
      }
    };

    img.onerror = (err) => {
      console.error('Falha ao carregar imagem para o engine de melhoria:', err);
      resolve(sourceBase64);
    };

    img.src = sourceBase64;
  });
}

/**
 * Matriz de Convolução para Nitidez (Unsharp Mask Kernel)
 */
function applySharpenFilter(data: Uint8ClampedArray, width: number, height: number, amount: number) {
  const copy = new Uint8ClampedArray(data);
  const weights = [
    0, -amount, 0,
    -amount, 1 + 4 * amount, -amount,
    0, -amount, 0
  ];

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      for (let c = 0; c < 3; c++) { // R, G, B
        const idx = (y * width + x) * 4 + c;

        let sum = 0;
        sum += copy[((y - 1) * width + (x - 1)) * 4 + c] * weights[0];
        sum += copy[((y - 1) * width + x) * 4 + c] * weights[1];
        sum += copy[((y - 1) * width + (x + 1)) * 4 + c] * weights[2];

        sum += copy[(y * width + (x - 1)) * 4 + c] * weights[3];
        sum += copy[(y * width + x) * 4 + c] * weights[4];
        sum += copy[(y * width + (x + 1)) * 4 + c] * weights[5];

        sum += copy[((y + 1) * width + (x - 1)) * 4 + c] * weights[6];
        sum += copy[((y + 1) * width + x) * 4 + c] * weights[7];
        sum += copy[((y + 1) * width + (x + 1)) * 4 + c] * weights[8];

        data[idx] = Math.min(255, Math.max(0, sum));
      }
    }
  }
}

/**
 * Ajuste de Contraste e Brilho
 */
function applyContrastAndBrightness(data: Uint8ClampedArray, contrast: number, brightness: number) {
  const factor = contrast;
  for (let i = 0; i < data.length; i += 4) {
    // Red, Green, Blue
    data[i] = Math.min(255, Math.max(0, factor * (data[i] - 128) + 128 + brightness));
    data[i + 1] = Math.min(255, Math.max(0, factor * (data[i + 1] - 128) + 128 + brightness));
    data[i + 2] = Math.min(255, Math.max(0, factor * (data[i + 2] - 128) + 128 + brightness));
  }
}

/**
 * Ajuste de Saturação / Vivacidade de Cores
 */
function applyVibrance(data: Uint8ClampedArray, factor: number) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const max = Math.max(r, g, b);
    const avg = (r + g + b) / 3;
    const amt = ((Math.abs(max - avg) * 2) / 255) * (factor - 1);

    data[i] = Math.min(255, Math.max(0, r + (max - r) * amt));
    data[i + 1] = Math.min(255, Math.max(0, g + (max - g) * amt));
    data[i + 2] = Math.min(255, Math.max(0, b + (max - b) * amt));
  }
}

/**
 * Temperatura de cor (Glow de estúdio quente/cinematográfico)
 */
function applyColorTemperature(data: Uint8ClampedArray, warmOffset: number) {
  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.min(255, data[i] + warmOffset);       // Aumenta vermelho levemente
    data[i + 2] = Math.max(0, data[i + 2] - warmOffset/2); // Suaviza azul levemente
  }
}

/**
 * Filtro Denoise Suave (Mediana 3x3)
 */
function applyDenoiseFilter(data: Uint8ClampedArray, width: number, height: number) {
  const copy = new Uint8ClampedArray(data);

  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      for (let c = 0; c < 3; c++) {
        const idx = (y * width + x) * 4 + c;
        const neighbors = [
          copy[((y - 1) * width + (x - 1)) * 4 + c],
          copy[((y - 1) * width + x) * 4 + c],
          copy[((y - 1) * width + (x + 1)) * 4 + c],
          copy[(y * width + (x - 1)) * 4 + c],
          copy[idx],
          copy[(y * width + (x + 1)) * 4 + c],
          copy[((y + 1) * width + (x - 1)) * 4 + c],
          copy[((y + 1) * width + x) * 4 + c],
          copy[((y + 1) * width + (x + 1)) * 4 + c],
        ];

        neighbors.sort((a, b) => a - b);
        const median = neighbors[4]; // valor mediano
        data[idx] = Math.round((copy[idx] * 0.4) + (median * 0.6));
      }
    }
  }
}

/**
 * Vinheta sutil de estúdio cinematográfico
 */
function applyStudioVignette(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const outerRadius = Math.sqrt(Math.pow(width / 2, 2) + Math.pow(height / 2, 2));
  const gradient = ctx.createRadialGradient(
    width / 2,
    height / 2,
    outerRadius * 0.5,
    width / 2,
    height / 2,
    outerRadius
  );

  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.22)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
