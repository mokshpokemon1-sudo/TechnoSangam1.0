import * as tf from '@tensorflow/tfjs';
import * as coco from '@tensorflow-models/coco-ssd';

type Request = { id: number; type: 'load'; modelUrl: string } | { id: number; type: 'detect'; buffer: ArrayBuffer; width: number; height: number };
let model: coco.ObjectDetection | null = null;
const port = self as unknown as { postMessage: (value: unknown) => void; onmessage: (event: MessageEvent<Request>) => void };
port.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      await tf.ready();
      model = await coco.load({ base: 'lite_mobilenet_v2', modelUrl: data.modelUrl });
      port.postMessage({ id: data.id, result: true });
    } else {
      if (!model) throw new Error('Detection model is unavailable');
      const pixels = new ImageData(new Uint8ClampedArray(data.buffer), data.width, data.height);
      const result = await model.detect(pixels, 50, 0.25);
      port.postMessage({ id: data.id, result: result.filter(item => item.class === 'person') });
    }
  } catch (error) {
    port.postMessage({ id: data.id, error: error instanceof Error ? error.message : String(error) });
  }
};
