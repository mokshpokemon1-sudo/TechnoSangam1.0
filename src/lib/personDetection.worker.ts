import * as tf from '@tensorflow/tfjs';

type Request = { id: number; type: 'load'; modelUrl: string } | { id: number; type: 'detect'; buffer: ArrayBuffer; width: number; height: number; nmsIou?: number; filterWide?: boolean };
type Detection = { bbox: [number, number, number, number]; class: 'person'; score: number };
let model: tf.GraphModel | null = null;
const port = self as unknown as { postMessage: (value: unknown) => void; onmessage: (event: MessageEvent<Request>) => void };

// COCO-SSD outputs class scores and normalized YXYX boxes. Keep the backend
// stable and perform person filtering and NMS on the downloaded results.
function personBoxes(scores: Float32Array | Int32Array | Uint8Array, boxes: Float32Array | Int32Array | Uint8Array, count: number, classes: number, width: number, height: number, nmsIou: number, filterWide: boolean): Detection[] {
  const candidates: { index: number; score: number }[] = [];
  for (let i = 0; i < count; i++) {
    const score = scores[i * classes];
    if (score < 0.25) continue;
    const b = i * 4;
    const boxWidth = (boxes[b + 3] - boxes[b + 1]) * width;
    const boxHeight = (boxes[b + 2] - boxes[b]) * height;
    // Low-confidence, very wide boxes often cover several people or background.
    if (filterWide && boxHeight > 0 && boxWidth / boxHeight > 1.6 && score < 0.7) continue;
    let isPerson = true;
    for (let j = 1; j < classes; j++) {
      if (scores[i * classes + j] > score) { isPerson = false; break; }
    }
    if (isPerson) candidates.push({ index: i, score });
  }
  candidates.sort((a, b) => b.score - a.score);
  const kept: number[] = [];
  const overlap = (a: number, b: number) => {
    const ai = a * 4, bi = b * 4;
    const intersection = Math.max(0, Math.min(boxes[ai + 2], boxes[bi + 2]) - Math.max(boxes[ai], boxes[bi])) *
      Math.max(0, Math.min(boxes[ai + 3], boxes[bi + 3]) - Math.max(boxes[ai + 1], boxes[bi + 1]));
    const area = (i: number) => Math.max(0, boxes[i + 2] - boxes[i]) * Math.max(0, boxes[i + 3] - boxes[i + 1]);
    return intersection / Math.max(1e-8, area(ai) + area(bi) - intersection);
  };
  const result: Detection[] = [];
  for (const { index, score } of candidates) {
    if (kept.some(other => overlap(index, other) > nmsIou)) continue;
    kept.push(index);
    const i = index * 4;
    result.push({ class: 'person', score, bbox: [boxes[i + 1] * width, boxes[i] * height,
      (boxes[i + 3] - boxes[i + 1]) * width, (boxes[i + 2] - boxes[i]) * height] });
    if (result.length === 50) break;
  }
  return result;
}

port.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      await tf.ready();
      model = await tf.loadGraphModel(data.modelUrl);
      const warmup = tf.zeros([1, 300, 300, 3], 'int32');
      try {
        const outputs = await model.executeAsync(warmup) as tf.Tensor[];
        await Promise.all(outputs.map(tensor => tensor.data()));
        tf.dispose(outputs);
      } finally { warmup.dispose(); }
      port.postMessage({ id: data.id, result: true });
    } else {
      if (!model) throw new Error('Detection model is unavailable');
      const pixels = new ImageData(new Uint8ClampedArray(data.buffer), data.width, data.height);
      const batch = tf.tidy(() => tf.expandDims(tf.browser.fromPixels(pixels)));
      let outputs: tf.Tensor[] = [];
      try {
        outputs = await model.executeAsync(batch) as tf.Tensor[];
        const [scores, boxes] = await Promise.all([outputs[0].data(), outputs[1].data()]);
        const result = personBoxes(scores, boxes, outputs[0].shape[1], outputs[0].shape[2], data.width, data.height, data.nmsIou ?? 0.25, data.filterWide ?? false);
        port.postMessage({ id: data.id, result });
      } finally { batch.dispose(); tf.dispose(outputs); }
    }
  } catch (error) {
    port.postMessage({ id: data.id, error: error instanceof Error ? error.message : String(error) });
  }
};
