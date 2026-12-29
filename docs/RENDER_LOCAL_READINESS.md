# Render preparation

The root project uses Express to serve the Vite build and the crowd API in one Node process. No deployment has been performed.

## Verify locally first

1. Install a Node.js version supported by the project dependencies, with npm available.
2. Open a terminal in the project folder.
3. Run `npm ci`, then `npm run lint`, then `npm run build`.
4. Run `npm start` and open `http://localhost:3000` unless a different port is configured.
5. Check the Command Center, camera studio, pilgrim guidance, registration and map navigation. Stop the server with Ctrl+C.

## Future Render configuration

When you have separately approved deployment, use a Node web service with the project root as its root directory.

| Setting | Value |
| --- | --- |
| Build command | `npm ci && npm run build` |
| Start command | `npm start` |
| Port | Use the platform-provided `PORT` |
| Output | Express serves `dist` and the API from the same process |

The default Vite base is `/`. A custom base path requires corresponding hosting and asset configuration. The `start` script uses `tsx`, which is listed in production dependencies.

## Readiness limits

Registration and operations records remain browser-local. Crowd aggregation is in process memory and resets on restart. This configuration does not provide durable shared records or verified temple occupancy. Authentication and authorization require independent verification before any institutional use. The configuration has not been validated on Render.
