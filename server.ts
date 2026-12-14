import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isInsideNashikMap,
  snapToCrowdCell,
} from './src/lib/crowdLocation.js';

interface ActiveLocation {
  sessionId: string;
  latitude: number;
  longitude: number;
  lastSeen: number;
}

interface OperationsCrowdSignal {
  destinationId: 'trimbakeshwar' | 'saptashrungi' | 'shirdi';
  zoneName: string;
  count: number;
  warningThreshold: number | null;
  thresholdLoadPercent: number | null;
  reportedAt: number;
}

const activeLocations = new Map<string, ActiveLocation>();
const operationsCrowdSignals = new Map<OperationsCrowdSignal['destinationId'], OperationsCrowdSignal>();
const LOCATION_TTL_MS = 2 * 60 * 1000;
const SESSION_ID_PATTERN = /^[0-9a-f-]{36}$/i;
const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

function removeExpiredLocations(now = Date.now()) {
  for (const [sessionId, location] of activeLocations) {
    if (now - location.lastSeen > LOCATION_TTL_MS) activeLocations.delete(sessionId);
  }
}

function makeCrowdSummary() {
  const now = Date.now();
  removeExpiredLocations(now);
  const counts = new Map<string, { latitude: number; longitude: number; participants: number }>();

  for (const location of activeLocations.values()) {
    const key = `${location.latitude}:${location.longitude}`;
    const cell = counts.get(key) ?? {
      latitude: location.latitude,
      longitude: location.longitude,
      participants: 0,
    };
    cell.participants += 1;
    counts.set(key, cell);
  }

  return {
    activeParticipants: activeLocations.size,
    cells: [...counts.values()].filter((cell) => cell.participants >= 3),
    updatedAt: now,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1kb' }));

  app.get('/api/crowd/summary', (_request, response) => {
    response.json(makeCrowdSummary());
  });

  app.get('/api/crowd/operations', (_request, response) => {
    response.json({ signals: Object.fromEntries(operationsCrowdSignals) });
  });

  app.post('/api/crowd/operations', (request, response) => {
    const signals = request.body?.signals;
    if (!signals || typeof signals !== 'object' || Array.isArray(signals)) {
      response.status(400).json({ error: 'Operations crowd signals must be an object.' });
      return;
    }

    const validDestinations = new Set(['trimbakeshwar', 'saptashrungi', 'shirdi']);
    let accepted = 0;
    for (const [destinationId, value] of Object.entries(signals)) {
      if (!validDestinations.has(destinationId) || !value || typeof value !== 'object') continue;
      const signal = value as Partial<OperationsCrowdSignal>;
      if (
        typeof signal.zoneName !== 'string' || signal.zoneName.length > 120 ||
        typeof signal.count !== 'number' || !Number.isInteger(signal.count) || signal.count < 0 || signal.count > 1_000_000 ||
        (signal.warningThreshold !== null && (typeof signal.warningThreshold !== 'number' || !Number.isInteger(signal.warningThreshold) || signal.warningThreshold <= 0)) ||
        typeof signal.reportedAt !== 'number' || !Number.isFinite(signal.reportedAt) || signal.reportedAt > Date.now() + 60_000
      ) continue;

      const current = operationsCrowdSignals.get(destinationId as OperationsCrowdSignal['destinationId']);
      if (current && current.reportedAt > signal.reportedAt) continue;
      const warningThreshold = signal.warningThreshold ?? null;
      operationsCrowdSignals.set(destinationId as OperationsCrowdSignal['destinationId'], {
        destinationId: destinationId as OperationsCrowdSignal['destinationId'],
        zoneName: signal.zoneName.trim(),
        count: signal.count,
        warningThreshold,
        thresholdLoadPercent: warningThreshold ? Math.round((signal.count / warningThreshold) * 100) : null,
        reportedAt: signal.reportedAt,
      });
      accepted += 1;
    }

    response.json({ accepted });
  });

  app.post('/api/crowd/location', (request, response) => {
    const { sessionId, latitude, longitude } = request.body ?? {};
    if (
      typeof sessionId !== 'string' ||
      !SESSION_ID_PATTERN.test(sessionId) ||
      typeof latitude !== 'number' ||
      typeof longitude !== 'number' ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      !isInsideNashikMap(latitude, longitude)
    ) {
      response.status(400).json({ error: 'A valid coarse location in the Nashik map area is required.' });
      return;
    }

    const coarseLocation = snapToCrowdCell(latitude, longitude);
    activeLocations.set(sessionId, {
      sessionId,
      ...coarseLocation,
      lastSeen: Date.now(),
    });
    response.status(204).end();
  });

  app.post('/api/crowd/leave', (request, response) => {
    const { sessionId } = request.body ?? {};
    if (typeof sessionId === 'string' && SESSION_ID_PATTERN.test(sessionId)) {
      activeLocations.delete(sessionId);
    }
    response.status(204).end();
  });

  const pruneTimer = setInterval(removeExpiredLocations, Math.max(10_000, LOCATION_TTL_MS / 2));
  pruneTimer.unref();

  if (process.env.NODE_ENV === 'production' || process.argv.includes('--production')) {
    const distributionDirectory = path.join(rootDirectory, 'dist');
    app.use(express.static(distributionDirectory));
    app.get('*', (_request, response) => {
      response.sendFile(path.join(distributionDirectory, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      configFile: path.join(rootDirectory, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.use('*', async (request, response, next) => {
      try {
        const { readFile } = await import('node:fs/promises');
        const template = await readFile(path.join(rootDirectory, 'index.html'), 'utf-8');
        const html = await vite.transformIndexHtml(request.originalUrl, template);
        response.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (error) {
        next(error);
      }
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`TechnoSangam is listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start TechnoSangam:', error);
  process.exitCode = 1;
});
