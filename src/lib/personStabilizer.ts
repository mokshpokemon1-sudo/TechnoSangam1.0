import type { DetectedObject } from '@tensorflow-models/coco-ssd';

const overlap = (a: number[], b: number[]) => {
  const width = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]));
  const height = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const intersection = width * height;
  return intersection / Math.max(1e-8, a[2] * a[3] + b[2] * b[3] - intersection);
};

/** Stabilize only current detections. Missing detections never produce boxes. */
export class PersonStabilizer {
  private previous: DetectedObject[] = [];

  update(people: DetectedObject[]) {
    const used = new Set<number>();
    const next: DetectedObject[] = [];
    const visible: DetectedObject[] = [];
    for (const person of people) {
      let match = -1;
      let best = 0.45;
      this.previous.forEach((prior, index) => {
        if (used.has(index)) return;
        const iou = overlap(person.bbox, prior.bbox);
        if (iou > best) { best = iou; match = index; }
      });
      if (match >= 0) used.add(match);
      // Require a second observation for low-confidence candidates.
      const confirmed = person.score >= 0.35 || match >= 0;
      const prior = match >= 0 ? this.previous[match] : undefined;
      const bbox = prior && confirmed
        ? person.bbox.map((value, i) => value * 0.85 + prior.bbox[i] * 0.15) as DetectedObject['bbox']
        : person.bbox;
      const stabilized = { ...person, bbox };
      next.push(stabilized);
      if (confirmed) visible.push(stabilized);
    }
    this.previous = next;
    return visible;
  }

  reset() { this.previous = []; }
}
