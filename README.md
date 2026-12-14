# TechnoSangam

TechnoSangam brings people, places, and movement together: browser-based video detection and opt-in, approximate GPS crowd activity support the Nashik visitor map and pilgrimage planner. Its map-pin mark represents a destination; the converging lines and connected points represent pilgrims, routes, and crowd signals meeting in one place.

---

## 🚀 Features

* Real-time people detection
* Crowd / people counting
* Bounding box visualization
* Browser-based execution
* Lightweight and fast inference
* Video stream support
* Opt-in phone location sharing with approximate crowd hotspots

---

## 🧠 Tech Stack

* TensorFlow.js
* TypeScript
* Vite
* HTML/CSS
* Node.js

---

## 📂 Project Structure

```
TechnoSangam/
│
├── src/              # Core detection logic
├── scripts/          # Utility scripts
├── docs/             # Documentation files
├── index.html        # App entry point
├── package.json      # Dependencies
├── vite.config.ts    # Vite configuration
└── README.md
```

---

## How GPS Crowd Activity Works

Visitors choose **Share my location** on the Nashik map and grant the browser location permission. The app rounds each position to an approximately 500 m map cell before sending it to the same-origin API. The server returns aggregate cell counts only; map cells appear after at least three app sessions are present, and individual reports expire after two minutes.

The prototype labels cells with 3–5 sessions as moderate, 6–14 as busy, and 15 or more as crowded. These are starting thresholds for app activity, not validated estimates of physical occupancy.

This signal counts only app sessions that opt in and have TechnoSangam open. It is an app-usage estimate, not a count of everyone physically present. The current server keeps reports in memory, so a restart clears them; run one server instance for a shared view. Phone location access requires HTTPS on a deployed host; desktop `localhost` is suitable for development.

## Blueprint prototype status

The visitor journey and operations console are demonstration workflows. Operations records are saved in browser `localStorage`, so they do not synchronize across devices or provide secure access control. GPS aggregation is in-memory and approximate. Visitor reports do not dispatch responders; pass requests do not issue official or paid tickets; and draft gate, parking, event, and medical records must be verified by the responsible authority. Do not use this prototype for real-time emergency, evacuation, capacity, or traffic decisions. See [`docs/BLUEPRINT_IMPLEMENTATION_STATUS.md`](docs/BLUEPRINT_IMPLEMENTATION_STATUS.md) for the implementation inventory and production prerequisites.

The visitor **Kumbh guide** and operations **Parisar reference** include the route, ghat, landmark, distance, railway, facility, and planning caveat tables from the Nashik-Trimbakeshwar Kumbh Parisar reference dated 10 December 2026. Use official authority sources linked in the app to check for later changes.

The visitor **Shirdi guide** and operations **Shirdi plan** include the Shirdi institution brief’s crowd-scale references, festival surge windows, Sansthan service baseline, documented Gate 1 / Gate 6 / Shani Gate information, local religious circuit with Google Maps mode links, mobility-layer requirements, proposed crowd-intelligence capabilities, success measures, implementation sequence, and source links. These are dated planning references: confirm gates, routes, capacities, hours, access and pass rules with Shri Saibaba Sansthan Trust before real-world use. TechnoSangam does not sell or issue darshan passes.

## ⚙️ How Video Detection Works

1. Video input is captured from camera or file
2. TensorFlow.js loads the detection model
3. Humans are detected in each frame
4. Bounding boxes are drawn around people
5. Total count is calculated
6. Results displayed in real time

---

## 🖥️ Run Locally

### Prerequisites

* Node.js installed

### Installation

```bash
npm install
```

### Set API Key

Create `.env.local` and add:

```
GEMINI_API_KEY=your_api_key_here
```

### Run the Full App Locally

```bash
npm run dev
```

The web app and crowd API run together at:

```
http://localhost:3000
```

For a production server, build the frontend and start the Node service:

```bash
npm run build
npm start
```

Static-only hosting such as GitHub Pages can serve the interface, but cannot aggregate GPS reports across phones. Use an HTTPS host that runs the Node server for live multi-user crowd activity.

## Deploy to GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` builds the Vite app and publishes it to GitHub Pages when the repository's default branch is updated. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The workflow detects the repository name and sets the Vite base path for project pages automatically.

---

## 📊 Use Cases

* Smart surveillance systems
* Event monitoring
* Campus safety
* Public space analytics
* Footfall counting

---

## 🔮 Future Improvements

* Heatmap visualization
* Person tracking IDs
* Multi-camera support
* Overcrowding alerts

---

## 👤 Author

Shreyash Sable
