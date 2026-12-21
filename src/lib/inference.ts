import type { Frame } from 'react-native-vision-camera';

export type ModelInputLayout = 'nhwc' | 'nchw';

export const MODEL_INPUT_SIZE = 224;
export const MODEL_INPUT_LAYOUT: ModelInputLayout = 'nchw';

const IMAGENET_MEAN_R = 0.485;
const IMAGENET_MEAN_G = 0.456;
const IMAGENET_MEAN_B = 0.406;
const IMAGENET_STD_R = 0.229;
const IMAGENET_STD_G = 0.224;
const IMAGENET_STD_B = 0.225;

export interface RawPrediction {
  index: number;
  confidence: number;
}

export function frameToModelInput(
  frame: Frame,
  size: number,
  layout: ModelInputLayout,
): Float32Array | null {
  'worklet';

  if (!frame.hasPixelBuffer) return null;

  const width = frame.width;
  const height = frame.height;
  const format = frame.pixelFormat;

  if (width <= 0 || height <= 0) return null;
  if (format.indexOf('rgb') !== 0) return null;

  const rowBytes = frame.bytesPerRow || width * 4;
  const bytesPerPixel = Math.max(1, Math.round(rowBytes / width));
  if (bytesPerPixel < 3) return null;

  let redOffset = 0;
  let greenOffset = 1;
  let blueOffset = 2;

  if (format.indexOf('bgra') >= 0) {
    redOffset = 2;
    greenOffset = 1;
    blueOffset = 0;
  } else if (format.indexOf('abgr') >= 0) {
    redOffset = 3;
    greenOffset = 2;
    blueOffset = 1;
  } else if (format.indexOf('argb') >= 0) {
    redOffset = 1;
    greenOffset = 2;
    blueOffset = 3;
  } else if (format.indexOf('bgr') >= 0) {
    redOffset = 2;
    greenOffset = 1;
    blueOffset = 0;
  }

  const pixels = new Uint8Array(frame.getPixelBuffer());
  const input = new Float32Array(size * size * 3);
  const channelStride = size * size;
  const isNchw = layout === 'nchw';

  const cropSize = Math.min(width, height);
  const cropX = (width - cropSize) / 2;
  const cropY = (height - cropSize) / 2;
  const scale = cropSize / size;

  for (let y = 0; y < size; y++) {
    const sourceY = Math.min(
      height - 1,
      Math.floor(cropY + (y + 0.5) * scale),
    );

    for (let x = 0; x < size; x++) {
      const sourceX = Math.min(
        width - 1,
        Math.floor(cropX + (x + 0.5) * scale),
      );
      const sourceOffset = sourceY * rowBytes + sourceX * bytesPerPixel;
      const targetOffset = isNchw ? y * size + x : (y * size + x) * 3;

      const red =
        (pixels[sourceOffset + redOffset] / 255 - IMAGENET_MEAN_R) /
        IMAGENET_STD_R;
      const green =
        (pixels[sourceOffset + greenOffset] / 255 - IMAGENET_MEAN_G) /
        IMAGENET_STD_G;
      const blue =
        (pixels[sourceOffset + blueOffset] / 255 - IMAGENET_MEAN_B) /
        IMAGENET_STD_B;

      if (isNchw) {
        input[targetOffset] = red;
        input[targetOffset + channelStride] = green;
        input[targetOffset + channelStride * 2] = blue;
      } else {
        input[targetOffset] = red;
        input[targetOffset + 1] = green;
        input[targetOffset + 2] = blue;
      }
    }
  }

  return input;
}

export function predictionFromScores(
  scores: Float32Array,
  expectedClasses: number,
): RawPrediction | null {
  'worklet';

  if (scores.length !== expectedClasses || scores.length === 0) {
    return null;
  }

  let maxIndex = 0;
  let maxScore = -Infinity;
  let sum = 0;
  let looksLikeProbabilities = true;

  for (let index = 0; index < scores.length; index++) {
    const score = scores[index];
    if (!Number.isFinite(score)) return null;
    if (score < -0.0001 || score > 1.0001) looksLikeProbabilities = false;
    if (score > maxScore) {
      maxScore = score;
      maxIndex = index;
    }
    sum += score;
  }

  let confidence: number;

  if (looksLikeProbabilities && Math.abs(sum - 1) < 0.06) {
    confidence = maxScore;
  } else {
    let expSum = 0;
    for (let index = 0; index < scores.length; index++) {
      expSum += Math.exp(scores[index] - maxScore);
    }
    confidence = expSum > 0 ? 1 / expSum : 0;
  }

  return {
    index: maxIndex,
    confidence: Math.max(0, Math.min(1, confidence)),
  };
}
