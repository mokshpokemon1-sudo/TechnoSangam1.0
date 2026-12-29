import type { DetectedObject } from '@tensorflow-models/coco-ssd';

export const PERSON_MIN_SCORE = 0.25;
type DetectionOptions = { nmsIou?: number; filterWide?: boolean };
export type PersonModel = { detect: (pixels: ImageData, options?: DetectionOptions) => Promise<DetectedObject[]> };
let modelPromise: Promise<PersonModel> | null = null;
let inferenceQueue: Promise<unknown> = Promise.resolve();
let canvas: HTMLCanvasElement | null = null;

/** Run inference off the UI thread and serve the model from this deployment. */
export function loadPersonModel(): Promise<PersonModel> {
  if (modelPromise) return modelPromise;
  modelPromise = (async () => {
    const worker = new Worker(new URL('./personDetection.worker.ts', import.meta.url), { type: 'module' });
    let nextId = 0;
    const pending = new Map<number, { resolve: (value: unknown) => void; reject: (reason: Error) => void }>();
    const fail = (error: Error) => {
      pending.forEach(p => p.reject(error));
      pending.clear();
      worker.terminate();
      modelPromise = null;
    };
    worker.onmessage = ({ data }: MessageEvent<{ id: number; result?: unknown; error?: string }>) => {
      const request = pending.get(data.id);
      if (!request) return;
      pending.delete(data.id);
      if (data.error) request.reject(new Error(data.error));
      else request.resolve(data.result);
    };
    worker.onerror = () => fail(new Error('Detection worker failed'));
    const request = (message: object, transfer: Transferable[] = []) => new Promise<unknown>((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      try { worker.postMessage({ ...message, id }, transfer); }
      catch (error) { pending.delete(id); reject(error); }
    });
    try {
      const modelUrl = new URL(`${import.meta.env.BASE_URL}models/coco-ssd/model.json`, window.location.origin).href;
      await request({ type: 'load', modelUrl });
      return {
        detect: (pixels: ImageData, options?: DetectionOptions) => request({
          type: 'detect', buffer: pixels.data.buffer, width: pixels.width, height: pixels.height, ...options,
        }, [pixels.data.buffer as ArrayBuffer]) as Promise<DetectedObject[]>,
      };
    } catch (error) {
      worker.terminate();
      throw error;
    }
  })().catch(error => { modelPromise = null; throw error; });
  return modelPromise;
}

/** Serialize frame capture and inference across monitors. */
export function detectPeople(model: PersonModel, input: HTMLVideoElement | HTMLImageElement, isCurrent: () => boolean, maxDimension = 640, options?: DetectionOptions) {
  const result = inferenceQueue.then(async () => {
    if (!isCurrent()) return [];
    const width = input instanceof HTMLVideoElement ? input.videoWidth : input.naturalWidth;
    const height = input instanceof HTMLVideoElement ? input.videoHeight : input.naturalHeight;
    if (!width || !height) return [];
    const scale = Math.min(1, maxDimension / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    canvas ??= document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Frame capture is unavailable');
    ctx.drawImage(input, 0, 0, w, h);
    const predictions = await model.detect(ctx.getImageData(0, 0, w, h), options);
    if (!isCurrent()) return [];
    return predictions.filter(item => item.class === 'person' && item.score >= PERSON_MIN_SCORE).map(item => {
      const [x, y, bw, bh] = item.bbox;
      return { ...item, bbox: [x * width / w, y * height / h, bw * width / w, bh * height / h] as [number, number, number, number] };
    });
  });
  inferenceQueue = result.catch(() => undefined);
  return result;
}

export function drawPeople(canvas: HTMLCanvasElement, width: number, height: number, people: DetectedObject[]) {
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
