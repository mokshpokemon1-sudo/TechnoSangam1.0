import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

export const PERSON_MIN_SCORE = 0.25;
const MAX_BOXES = 50;
let modelPromise: Promise<cocoSsd.ObjectDetection> | null = null;
let inferenceQueue: Promise<unknown> = Promise.resolve();

/** Load the same COCO-SSD weights from this deployment, once per page. */
export function loadPersonModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      await tf.ready();
      const modelUrl = `${import.meta.env.BASE_URL}models/coco-ssd/model.json`;
      return cocoSsd.load({ base: 'lite_mobilenet_v2', modelUrl });
    })().catch((error) => {
      modelPromise = null;
      throw error;
    });
  }
  return modelPromise;
}

/** COCO-SSD changes the TF backend during postprocessing. Serialize calls
 * across previews so concurrent monitors cannot race that backend switch. */
export function detectPeople(
  model: cocoSsd.ObjectDetection,
  input: HTMLVideoElement | HTMLImageElement,
  isCurrent: () => boolean,
) {
  const result = inferenceQueue.then(async () => {
    if (!isCurrent()) return [];
    const predictions = await model.detect(input, MAX_BOXES, PERSON_MIN_SCORE);
    return predictions.filter((item) => item.class === 'person' && item.score >= PERSON_MIN_SCORE);
  });
  inferenceQueue = result.catch(() => undefined);
  return result;
}

export function drawPeople(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  people: cocoSsd.DetectedObject[],
) {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  const lineWidth = Math.max(2, Math.round(width / 320));
  ctx.lineWidth = lineWidth;
  ctx.font = `bold ${Math.max(13, lineWidth * 5)}px sans-serif`;
  people.forEach(({ bbox }, index) => {
    const [x, y, w, h] = bbox;
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(x, y, w, h);
    const label = `Person ${index + 1}`;
    const labelY = Math.max(0, y - 20);
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(x, labelY, ctx.measureText(label).width + 8, 20);
    ctx.fillStyle = '#fff';
    ctx.fillText(label, x + 4, labelY + 15);
  });
}
