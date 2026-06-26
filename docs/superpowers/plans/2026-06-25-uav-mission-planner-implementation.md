# UAV Mission Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local browser-based UAV training mission planning tool with resource libraries, offline XYZ/TMS tile maps, target intelligence, mission/subtask/route editing, task package JSON save/open, validation, and planning JSON export.

**Architecture:** Create a new standalone app in `D:\prj\uav_mission_planner`. Keep domain model, validation, tile URL generation, and export logic independent from DOM code so they are testable and can move into a desktop shell. Use a map-centered workbench: left resource library, center offline tile map and route editing, right mission tree, inspector, and validation issues.

**Tech Stack:** HTML, CSS, JavaScript ES modules, Canvas 2D, browser File API, Node.js built-in test runner (`node --test`), Python static server for manual checks.

---

## Execution Notes

Current `D:\prj` is not a valid git repository. Keep commit steps in the plan for execution after the workspace is initialized as a git repository or moved into one.

Use the bundled Node runtime if `node` is not on PATH:

```powershell
$env:PATH = "C:\Users\meili\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;$env:PATH"
```

## File Structure

- Create: `D:\prj\uav_mission_planner\package.json`  
  Test and serve scripts.
- Create: `D:\prj\uav_mission_planner\index.html`  
  Browser entry page.
- Create: `D:\prj\uav_mission_planner\README.md`  
  Run, test, and manual acceptance instructions.
- Create: `D:\prj\uav_mission_planner\src\main.js`  
  Browser composition root and event wiring.
- Create: `D:\prj\uav_mission_planner\src\styles.css`  
  Map-centered workbench layout.
- Create: `D:\prj\uav_mission_planner\src\domain\resources.js`  
  Resource library creation and immutable update functions.
- Create: `D:\prj\uav_mission_planner\src\domain\mission.js`  
  Task package, mission, subtask, route, and waypoint creation/update functions.
- Create: `D:\prj\uav_mission_planner\src\domain\templates.js`  
  Training subject templates.
- Create: `D:\prj\uav_mission_planner\src\domain\samples.js`  
  Seed resources and a sample task package.
- Create: `D:\prj\uav_mission_planner\src\domain\validator.js`  
  Validation report with object and field paths.
- Create: `D:\prj\uav_mission_planner\src\domain\exporter.js`  
  Planning JSON export adapter.
- Create: `D:\prj\uav_mission_planner\src\map\tileSource.js`  
  XYZ/TMS tile URL generation.
- Create: `D:\prj\uav_mission_planner\src\map\geo.js`  
  Web Mercator conversion and distance helpers.
- Create: `D:\prj\uav_mission_planner\src\map\mapState.js`  
  Map viewport state, route editing commands, and hit testing.
- Create: `D:\prj\uav_mission_planner\src\map\mapCanvas.js`  
  Canvas drawing for tiles, resources, coverage circles, routes, and waypoints.
- Create: `D:\prj\uav_mission_planner\src\ui\viewModel.js`  
  Derive render-friendly state from the task package.
- Create: `D:\prj\uav_mission_planner\src\ui\panels.js`  
  Render left resource panel, right mission panel, inspector, validation list, and route table.
- Create: `D:\prj\uav_mission_planner\src\storage\files.js`  
  Browser download and file-read helpers.
- Create: `D:\prj\uav_mission_planner\tests\*.test.js`  
  Node tests for domain, validation, export, tile URL, geo, map state, and view model.

---

### Task 1: Project Skeleton and Test Entry

**Files:**
- Create: `D:\prj\uav_mission_planner\package.json`
- Create: `D:\prj\uav_mission_planner\index.html`
- Create: `D:\prj\uav_mission_planner\src\main.js`
- Create: `D:\prj\uav_mission_planner\src\styles.css`
- Create: `D:\prj\uav_mission_planner\tests\smoke.test.js`

- [ ] **Step 1: Create the failing smoke test**

Create `D:\prj\uav_mission_planner\tests\smoke.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { appName, createInitialAppState } from '../src/main.js';

test('exposes the app name', () => {
  assert.equal(appName, 'UAV Mission Planner');
});

test('creates initial app state for the workbench', () => {
  const state = createInitialAppState();
  assert.equal(state.activeLibrary, 'maps');
  assert.equal(state.mode, 'Select');
  assert.equal(state.dirty, false);
});
```

- [ ] **Step 2: Run the smoke test and verify it fails**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\smoke.test.js
```

Expected: FAIL with `Cannot find module` for `src/main.js`.

- [ ] **Step 3: Add the minimal app skeleton**

Create `D:\prj\uav_mission_planner\package.json`:

```json
{
  "name": "uav-mission-planner",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test tests/*.test.js",
    "serve": "python -m http.server 5174"
  }
}
```

Create `D:\prj\uav_mission_planner\src\main.js`:

```js
export const appName = 'UAV Mission Planner';

export function createInitialAppState() {
  return {
    activeLibrary: 'maps',
    mode: 'Select',
    selectedId: null,
    dirty: false
  };
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('#app');
  const state = createInitialAppState();
  root.innerHTML = `
    <header class="topbar">
      <strong>${appName}</strong>
      <nav class="actions">
        <button type="button">新建任务</button>
        <button type="button">打开任务包</button>
        <button type="button">保存任务包</button>
        <button type="button">导出 JSON</button>
      </nav>
      <span class="status">Select / clean</span>
    </header>
    <main class="workbench">
      <aside class="panel">资源库：${state.activeLibrary}</aside>
      <section class="map-panel">
        <div class="toolbar">Select Target Route Measure Inspect</div>
        <canvas id="map" width="960" height="640"></canvas>
      </section>
      <aside class="panel">任务管理</aside>
    </main>
  `;
}
```

Create `D:\prj\uav_mission_planner\index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>UAV Mission Planner</title>
    <link rel="stylesheet" href="./src/styles.css">
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./src/main.js"></script>
  </body>
</html>
```

Create `D:\prj\uav_mission_planner\src\styles.css`:

```css
:root {
  color: #172033;
  background: #eef2f7;
  font-family: "Microsoft YaHei", "Segoe UI", Arial, sans-serif;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
}

button,
input,
select,
textarea {
  font: inherit;
}

.topbar {
  height: 52px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 14px;
  background: #ffffff;
  border-bottom: 1px solid #cbd5e1;
}

.actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

button {
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  padding: 6px 10px;
  cursor: pointer;
}

.status {
  border-radius: 999px;
  padding: 4px 8px;
  color: #166534;
  background: #dcfce7;
  font-size: 12px;
}

.workbench {
  height: calc(100vh - 52px);
  display: grid;
  grid-template-columns: 280px minmax(420px, 1fr) 360px;
  gap: 10px;
  padding: 10px;
}

.panel,
.map-panel {
  min-width: 0;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
}

.panel {
  padding: 12px;
  overflow: auto;
}

.map-panel {
  display: grid;
  grid-template-rows: 42px 1fr;
  overflow: hidden;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  border-bottom: 1px solid #cbd5e1;
  color: #64748b;
  font-size: 13px;
}

#map {
  width: 100%;
  height: 100%;
  display: block;
  background: #dbeafe;
}
```

- [ ] **Step 4: Run the smoke test and verify it passes**

Run:

```powershell
cd D:\prj\uav_mission_planner
npm test
```

Expected: PASS with `# fail 0`.

- [ ] **Step 5: Manual browser check**

Run:

```powershell
cd D:\prj\uav_mission_planner
python -m http.server 5174
```

Open `http://localhost:5174`. Expected: top bar, left resource panel, center map panel, and right mission panel are visible without console errors.

- [ ] **Step 6: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner
git commit -m "chore: scaffold uav mission planner"
```

---

### Task 2: Resource Library Domain Model

**Files:**
- Create: `D:\prj\uav_mission_planner\src\domain\resources.js`
- Create: `D:\prj\uav_mission_planner\tests\resources.test.js`

- [ ] **Step 1: Write resource model tests**

Create `D:\prj\uav_mission_planner\tests\resources.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createResourceLibrary,
  upsertMap,
  upsertAirport,
  upsertGroundStation,
  upsertTarget,
  removeResource,
  findResource
} from '../src/domain/resources.js';

test('creates empty resource library buckets', () => {
  const library = createResourceLibrary();
  assert.deepEqual(Object.keys(library), ['maps', 'airports', 'groundStations', 'targets']);
  assert.deepEqual(library.maps, []);
});

test('adds a map with XYZ tile metadata', () => {
  const library = upsertMap(createResourceLibrary(), {
    id: 'map_coast',
    name: '东南沿海',
    tileScheme: 'XYZ',
    urlTemplate: 'tiles/coast/{z}/{x}/{y}.png',
    minZoom: 8,
    maxZoom: 14,
    bounds: { west: 120.5, south: 23.0, east: 123.5, north: 26.0 },
    description: '训练海域'
  });
  assert.equal(library.maps.length, 1);
  assert.equal(findResource(library, 'maps', 'map_coast').tileScheme, 'XYZ');
});

test('updates airports, ground stations, and targets without mutating input', () => {
  const original = createResourceLibrary();
  const withAirport = upsertAirport(original, {
    id: 'airport_a',
    name: '训练机场 A',
    position: { lat: 24.2, lon: 121.8, altitudeM: 22 },
    runways: ['04/22'],
    supportedAircraft: ['uav_light'],
    description: '主起降机场'
  });
  const withStation = upsertGroundStation(withAirport, {
    id: 'gs_01',
    name: '指控站 01',
    position: { lat: 24.3, lon: 121.9, altitudeM: 45 },
    communicationRadiusKm: 80,
    linkType: 'C2',
    description: '固定站'
  });
  const withTarget = upsertTarget(withStation, {
    id: 'target_001',
    name: '目标 T-001',
    type: 'vehicle',
    position: { lat: 24.8, lon: 122.2, altitudeM: 0 },
    priority: 'high',
    intelligence: '疑似机动目标',
    description: '沿海道路附近'
  });
  assert.equal(original.airports.length, 0);
  assert.equal(withTarget.airports[0].name, '训练机场 A');
  assert.equal(withTarget.groundStations[0].communicationRadiusKm, 80);
  assert.equal(withTarget.targets[0].priority, 'high');
});

test('removes a resource from one bucket', () => {
  const library = upsertTarget(createResourceLibrary(), {
    id: 'target_001',
    name: '目标 T-001',
    type: 'vehicle',
    position: { lat: 24.8, lon: 122.2, altitudeM: 0 },
    priority: 'high',
    intelligence: '疑似机动目标',
    description: '沿海道路附近'
  });
  const next = removeResource(library, 'targets', 'target_001');
  assert.equal(next.targets.length, 0);
  assert.equal(library.targets.length, 1);
});
```

- [ ] **Step 2: Run resource tests and verify they fail**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\resources.test.js
```

Expected: FAIL with `Cannot find module '../src/domain/resources.js'`.

- [ ] **Step 3: Implement resource model**

Create `D:\prj\uav_mission_planner\src\domain\resources.js`:

```js
const RESOURCE_BUCKETS = ['maps', 'airports', 'groundStations', 'targets'];

export function createResourceLibrary() {
  return {
    maps: [],
    airports: [],
    groundStations: [],
    targets: []
  };
}

export function upsertMap(library, map) {
  return upsertResource(library, 'maps', {
    id: map.id,
    name: map.name,
    tileScheme: map.tileScheme,
    urlTemplate: map.urlTemplate,
    minZoom: map.minZoom,
    maxZoom: map.maxZoom,
    bounds: { ...map.bounds },
    description: map.description ?? ''
  });
}

export function upsertAirport(library, airport) {
  return upsertResource(library, 'airports', {
    id: airport.id,
    name: airport.name,
    position: { ...airport.position },
    runways: [...(airport.runways ?? [])],
    supportedAircraft: [...(airport.supportedAircraft ?? [])],
    description: airport.description ?? ''
  });
}

export function upsertGroundStation(library, groundStation) {
  return upsertResource(library, 'groundStations', {
    id: groundStation.id,
    name: groundStation.name,
    position: { ...groundStation.position },
    communicationRadiusKm: groundStation.communicationRadiusKm,
    linkType: groundStation.linkType ?? '',
    description: groundStation.description ?? ''
  });
}

export function upsertTarget(library, target) {
  return upsertResource(library, 'targets', {
    id: target.id,
    name: target.name,
    type: target.type,
    position: { ...target.position },
    priority: target.priority ?? 'normal',
    intelligence: target.intelligence ?? '',
    description: target.description ?? ''
  });
}

export function removeResource(library, bucket, id) {
  assertBucket(bucket);
  return {
    ...library,
    [bucket]: library[bucket].filter((item) => item.id !== id)
  };
}

export function findResource(library, bucket, id) {
  assertBucket(bucket);
  return library[bucket].find((item) => item.id === id) ?? null;
}

export function snapshotResources(library, refs) {
  return {
    airports: refs.airportIds.map((id) => findResource(library, 'airports', id)).filter(Boolean),
    groundStations: refs.groundStationIds.map((id) => findResource(library, 'groundStations', id)).filter(Boolean),
    targets: refs.targetIds.map((id) => findResource(library, 'targets', id)).filter(Boolean)
  };
}

function upsertResource(library, bucket, resource) {
  assertBucket(bucket);
  const existing = library[bucket].some((item) => item.id === resource.id);
  return {
    ...library,
    [bucket]: existing
      ? library[bucket].map((item) => (item.id === resource.id ? resource : item))
      : [...library[bucket], resource]
  };
}

function assertBucket(bucket) {
  if (!RESOURCE_BUCKETS.includes(bucket)) {
    throw new Error(`Unknown resource bucket: ${bucket}`);
  }
}
```

- [ ] **Step 4: Run resource tests and full tests**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\resources.test.js
npm test
```

Expected: both commands PASS with `# fail 0`.

- [ ] **Step 5: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/src/domain/resources.js uav_mission_planner/tests/resources.test.js
git commit -m "feat: add resource library model"
```

---

### Task 3: Mission Model, Templates, and Sample Data

**Files:**
- Create: `D:\prj\uav_mission_planner\src\domain\mission.js`
- Create: `D:\prj\uav_mission_planner\src\domain\templates.js`
- Create: `D:\prj\uav_mission_planner\src\domain\samples.js`
- Create: `D:\prj\uav_mission_planner\tests\mission.test.js`

- [ ] **Step 1: Write mission and template tests**

Create `D:\prj\uav_mission_planner\tests\mission.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMission,
  addRoute,
  addSubtaskFromTemplate,
  addWaypoint,
  createTaskPackage,
  setMapRef,
  updateWaypoint
} from '../src/domain/mission.js';
import { trainingTemplates } from '../src/domain/templates.js';
import { createSampleTaskPackage } from '../src/domain/samples.js';

test('creates a task package with metadata and resource snapshot buckets', () => {
  const taskPackage = createTaskPackage('coastal_recon_training');
  assert.equal(taskPackage.metadata.name, 'coastal_recon_training');
  assert.equal(taskPackage.metadata.coordinateSystem, 'WGS84');
  assert.deepEqual(Object.keys(taskPackage.resourceSnapshot), ['airports', 'groundStations', 'targets']);
});

test('sets map reference without mutating input', () => {
  const taskPackage = createTaskPackage('demo');
  const next = setMapRef(taskPackage, {
    mapId: 'map_coast',
    tileScheme: 'XYZ',
    urlTemplate: 'tiles/coast/{z}/{x}/{y}.png',
    minZoom: 8,
    maxZoom: 14
  });
  assert.equal(taskPackage.mapRef, null);
  assert.equal(next.mapRef.mapId, 'map_coast');
});

test('adds mission, templated subtask, route, and waypoints', () => {
  let taskPackage = createTaskPackage('demo');
  taskPackage = addMission(taskPackage, { id: 'mission_001', name: '海岸线侦察训练' });
  taskPackage = addRoute(taskPackage, { id: 'route_recon', name: 'Route-Recon' });
  taskPackage = addWaypoint(taskPackage, 'route_recon', {
    id: 'wp_001',
    lat: 24.8,
    lon: 122.1,
    altitudeM: 1200,
    speedMps: 35,
    action: 'takeoff'
  });
  taskPackage = addSubtaskFromTemplate(taskPackage, 'mission_001', 'recon_patrol', {
    id: 'subtask_001',
    airportId: 'airport_a',
    groundStationId: 'gs_01',
    targetIds: ['target_001'],
    routeId: 'route_recon'
  });
  assert.equal(taskPackage.missions[0].subtasks[0].name, '侦察巡逻');
  assert.equal(taskPackage.routes[0].waypoints[0].action, 'takeoff');
});

test('updates a waypoint immutably', () => {
  let taskPackage = createTaskPackage('demo');
  taskPackage = addRoute(taskPackage, { id: 'route_recon', name: 'Route-Recon' });
  taskPackage = addWaypoint(taskPackage, 'route_recon', {
    id: 'wp_001',
    lat: 24.8,
    lon: 122.1,
    altitudeM: 1200,
    speedMps: 35,
    action: 'survey'
  });
  const next = updateWaypoint(taskPackage, 'route_recon', 'wp_001', { altitudeM: 1500 });
  assert.equal(taskPackage.routes[0].waypoints[0].altitudeM, 1200);
  assert.equal(next.routes[0].waypoints[0].altitudeM, 1500);
});

test('defines five training templates', () => {
  assert.deepEqual(
    Object.keys(trainingTemplates),
    ['recon_patrol', 'point_watch', 'route_flight', 'target_approach', 'return_landing']
  );
});

test('creates sample package with one map, resources, mission, and route', () => {
  const sample = createSampleTaskPackage();
  assert.equal(sample.library.maps.length, 1);
  assert.equal(sample.taskPackage.missions.length, 1);
  assert.equal(sample.taskPackage.routes[0].waypoints.length >= 3, true);
});
```

- [ ] **Step 2: Run mission tests and verify they fail**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\mission.test.js
```

Expected: FAIL with `Cannot find module '../src/domain/mission.js'`.

- [ ] **Step 3: Implement training templates**

Create `D:\prj\uav_mission_planner\src\domain\templates.js`:

```js
export const trainingTemplates = {
  recon_patrol: {
    label: '侦察巡逻',
    required: ['airportId', 'groundStationId', 'targetIds', 'routeId'],
    defaultAltitudeM: 1200,
    defaultSpeedMps: 35,
    minWaypoints: 3,
    defaultAction: 'survey'
  },
  point_watch: {
    label: '定点监视',
    required: ['groundStationId', 'targetIds', 'routeId'],
    defaultAltitudeM: 1000,
    defaultSpeedMps: 25,
    minWaypoints: 1,
    defaultAction: 'watch'
  },
  route_flight: {
    label: '航线飞行',
    required: ['airportId', 'routeId'],
    defaultAltitudeM: 1000,
    defaultSpeedMps: 32,
    minWaypoints: 2,
    defaultAction: 'fly'
  },
  target_approach: {
    label: '目标抵近',
    required: ['groundStationId', 'targetIds', 'routeId'],
    defaultAltitudeM: 900,
    defaultSpeedMps: 30,
    minWaypoints: 2,
    defaultAction: 'approach'
  },
  return_landing: {
    label: '返航着陆',
    required: ['airportId', 'routeId'],
    defaultAltitudeM: 800,
    defaultSpeedMps: 28,
    minWaypoints: 2,
    defaultAction: 'return'
  }
};

export function getTrainingTemplate(templateId) {
  const template = trainingTemplates[templateId];
  if (!template) {
    throw new Error(`Unknown training template: ${templateId}`);
  }
  return template;
}
```

- [ ] **Step 4: Implement mission model**

Create `D:\prj\uav_mission_planner\src\domain\mission.js`:

```js
import { getTrainingTemplate } from './templates.js';

export function createTaskPackage(name = 'untitled_mission') {
  const now = new Date().toISOString();
  return {
    metadata: {
      name,
      version: '0.1.0',
      coordinateSystem: 'WGS84',
      createdAt: now,
      updatedAt: now
    },
    mapRef: null,
    resourceSnapshot: {
      airports: [],
      groundStations: [],
      targets: []
    },
    missions: [],
    routes: []
  };
}

export function touchPackage(taskPackage) {
  return {
    ...taskPackage,
    metadata: {
      ...taskPackage.metadata,
      updatedAt: new Date().toISOString()
    }
  };
}

export function setMapRef(taskPackage, mapRef) {
  return touchPackage({
    ...taskPackage,
    mapRef: { ...mapRef }
  });
}

export function setResourceSnapshot(taskPackage, resourceSnapshot) {
  return touchPackage({
    ...taskPackage,
    resourceSnapshot: {
      airports: resourceSnapshot.airports.map(cloneObject),
      groundStations: resourceSnapshot.groundStations.map(cloneObject),
      targets: resourceSnapshot.targets.map(cloneObject)
    }
  });
}

export function addMission(taskPackage, mission) {
  return touchPackage({
    ...taskPackage,
    missions: [
      ...taskPackage.missions,
      {
        id: mission.id,
        name: mission.name,
        subtasks: mission.subtasks ? mission.subtasks.map(cloneObject) : []
      }
    ]
  });
}

export function addSubtaskFromTemplate(taskPackage, missionId, templateId, input) {
  const template = getTrainingTemplate(templateId);
  const subtask = {
    id: input.id,
    template: templateId,
    name: template.label,
    airportId: input.airportId ?? null,
    groundStationId: input.groundStationId ?? null,
    targetIds: [...(input.targetIds ?? [])],
    routeId: input.routeId ?? null,
    parameters: {
      defaultAltitudeM: template.defaultAltitudeM,
      defaultSpeedMps: template.defaultSpeedMps,
      defaultAction: template.defaultAction,
      ...(input.parameters ?? {})
    }
  };
  return touchPackage({
    ...taskPackage,
    missions: taskPackage.missions.map((mission) =>
      mission.id === missionId
        ? { ...mission, subtasks: [...mission.subtasks, subtask] }
        : mission
    )
  });
}

export function addRoute(taskPackage, route) {
  return touchPackage({
    ...taskPackage,
    routes: [
      ...taskPackage.routes,
      {
        id: route.id,
        name: route.name,
        waypoints: route.waypoints ? route.waypoints.map(cloneObject) : []
      }
    ]
  });
}

export function addWaypoint(taskPackage, routeId, waypoint) {
  return updateRoute(taskPackage, routeId, (route) => ({
    ...route,
    waypoints: [...route.waypoints, cloneObject(waypoint)]
  }));
}

export function updateWaypoint(taskPackage, routeId, waypointId, patch) {
  return updateRoute(taskPackage, routeId, (route) => ({
    ...route,
    waypoints: route.waypoints.map((waypoint) =>
      waypoint.id === waypointId ? { ...waypoint, ...patch } : waypoint
    )
  }));
}

export function updateRoute(taskPackage, routeId, updater) {
  return touchPackage({
    ...taskPackage,
    routes: taskPackage.routes.map((route) => (route.id === routeId ? updater(route) : route))
  });
}

export function findRoute(taskPackage, routeId) {
  return taskPackage.routes.find((route) => route.id === routeId) ?? null;
}

function cloneObject(value) {
  return JSON.parse(JSON.stringify(value));
}
```

- [ ] **Step 5: Implement sample data**

Create `D:\prj\uav_mission_planner\src\domain\samples.js`:

```js
import {
  createResourceLibrary,
  snapshotResources,
  upsertAirport,
  upsertGroundStation,
  upsertMap,
  upsertTarget
} from './resources.js';
import {
  addMission,
  addRoute,
  addSubtaskFromTemplate,
  addWaypoint,
  createTaskPackage,
  setMapRef,
  setResourceSnapshot
} from './mission.js';

export function createSampleTaskPackage() {
  let library = createResourceLibrary();
  library = upsertMap(library, {
    id: 'map_coast',
    name: '东南沿海训练图',
    tileScheme: 'XYZ',
    urlTemplate: 'tiles/coast/{z}/{x}/{y}.png',
    minZoom: 8,
    maxZoom: 14,
    bounds: { west: 120.5, south: 23.0, east: 123.5, north: 26.0 },
    description: '示例离线瓦片目录'
  });
  library = upsertAirport(library, {
    id: 'airport_a',
    name: '训练机场 A',
    position: { lat: 24.2, lon: 121.8, altitudeM: 22 },
    runways: ['04/22'],
    supportedAircraft: ['uav_light'],
    description: '主起降机场'
  });
  library = upsertGroundStation(library, {
    id: 'gs_01',
    name: '指控站 01',
    position: { lat: 24.3, lon: 121.9, altitudeM: 45 },
    communicationRadiusKm: 80,
    linkType: 'C2',
    description: '固定地面站'
  });
  library = upsertTarget(library, {
    id: 'target_001',
    name: '目标 T-001',
    type: 'vehicle',
    position: { lat: 24.8, lon: 122.2, altitudeM: 0 },
    priority: 'high',
    intelligence: '疑似机动目标',
    description: '沿海道路附近'
  });

  let taskPackage = createTaskPackage('coastal_recon_training');
  taskPackage = setMapRef(taskPackage, library.maps[0]);
  taskPackage = setResourceSnapshot(
    taskPackage,
    snapshotResources(library, {
      airportIds: ['airport_a'],
      groundStationIds: ['gs_01'],
      targetIds: ['target_001']
    })
  );
  taskPackage = addMission(taskPackage, { id: 'mission_001', name: '海岸线侦察训练' });
  taskPackage = addRoute(taskPackage, { id: 'route_recon', name: 'Route-Recon' });
  taskPackage = addWaypoint(taskPackage, 'route_recon', {
    id: 'wp_001',
    lat: 24.2,
    lon: 121.8,
    altitudeM: 1200,
    speedMps: 35,
    action: 'takeoff'
  });
  taskPackage = addWaypoint(taskPackage, 'route_recon', {
    id: 'wp_002',
    lat: 24.8,
    lon: 122.2,
    altitudeM: 1200,
    speedMps: 35,
    action: 'survey'
  });
  taskPackage = addWaypoint(taskPackage, 'route_recon', {
    id: 'wp_003',
    lat: 24.25,
    lon: 121.85,
    altitudeM: 800,
    speedMps: 28,
    action: 'return'
  });
  taskPackage = addSubtaskFromTemplate(taskPackage, 'mission_001', 'recon_patrol', {
    id: 'subtask_001',
    airportId: 'airport_a',
    groundStationId: 'gs_01',
    targetIds: ['target_001'],
    routeId: 'route_recon'
  });

  return { library, taskPackage };
}
```

- [ ] **Step 6: Run mission tests and full tests**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\mission.test.js
npm test
```

Expected: both commands PASS with `# fail 0`.

- [ ] **Step 7: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/src/domain/mission.js uav_mission_planner/src/domain/templates.js uav_mission_planner/src/domain/samples.js uav_mission_planner/tests/mission.test.js
git commit -m "feat: add mission model and templates"
```

---

### Task 4: Validation and Planning JSON Export

**Files:**
- Create: `D:\prj\uav_mission_planner\src\domain\validator.js`
- Create: `D:\prj\uav_mission_planner\src\domain\exporter.js`
- Create: `D:\prj\uav_mission_planner\tests\validation-export.test.js`

- [ ] **Step 1: Write validation and export tests**

Create `D:\prj\uav_mission_planner\tests\validation-export.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { addMission, addRoute, addSubtaskFromTemplate, createTaskPackage, setMapRef } from '../src/domain/mission.js';
import { createSampleTaskPackage } from '../src/domain/samples.js';
import { validateTaskPackage } from '../src/domain/validator.js';
import { buildPlanningExport } from '../src/domain/exporter.js';

test('validates the sample package as ready', () => {
  const { taskPackage } = createSampleTaskPackage();
  const report = validateTaskPackage(taskPackage);
  assert.equal(report.status, 'ready');
  assert.deepEqual(report.issues, []);
});

test('blocks a package without a map reference', () => {
  const taskPackage = createTaskPackage('no_map');
  const report = validateTaskPackage(taskPackage);
  assert.equal(report.status, 'blocked');
  assert.equal(report.issues[0].fieldPath, 'mapRef');
});

test('blocks missing route and waypoint data', () => {
  let taskPackage = createTaskPackage('bad_route');
  taskPackage = setMapRef(taskPackage, {
    mapId: 'map_coast',
    tileScheme: 'XYZ',
    urlTemplate: 'tiles/coast/{z}/{x}/{y}.png',
    minZoom: 8,
    maxZoom: 14,
    bounds: { west: 120.5, south: 23.0, east: 123.5, north: 26.0 }
  });
  taskPackage = addMission(taskPackage, { id: 'mission_001', name: '训练任务' });
  taskPackage = addSubtaskFromTemplate(taskPackage, 'mission_001', 'route_flight', {
    id: 'subtask_001',
    airportId: 'airport_a',
    routeId: 'route_missing'
  });
  const report = validateTaskPackage(taskPackage);
  assert.equal(report.status, 'blocked');
  assert.equal(report.issues.some((issue) => issue.fieldPath.includes('routeId')), true);
});

test('warns when target intelligence is empty', () => {
  const { taskPackage } = createSampleTaskPackage();
  const next = {
    ...taskPackage,
    resourceSnapshot: {
      ...taskPackage.resourceSnapshot,
      targets: [{ ...taskPackage.resourceSnapshot.targets[0], intelligence: '' }]
    }
  };
  const report = validateTaskPackage(next);
  assert.equal(report.status, 'warnings');
  assert.equal(report.issues.some((issue) => issue.severity === 'warning'), true);
});

test('exports stable planning JSON for a valid package', () => {
  const { taskPackage } = createSampleTaskPackage();
  const bundle = buildPlanningExport(taskPackage);
  assert.equal(bundle.report.status, 'ready');
  assert.equal(bundle.fileName, 'coastal_recon_training.planning.json');
  assert.equal(bundle.json.metadata.name, 'coastal_recon_training');
  assert.equal(bundle.json.routes[0].waypoints.length, 3);
});

test('does not export planning JSON for a blocked package', () => {
  const taskPackage = createTaskPackage('blocked');
  const bundle = buildPlanningExport(taskPackage);
  assert.equal(bundle.report.status, 'blocked');
  assert.equal(bundle.json, null);
});
```

- [ ] **Step 2: Run validation/export tests and verify they fail**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\validation-export.test.js
```

Expected: FAIL with `Cannot find module '../src/domain/validator.js'`.

- [ ] **Step 3: Implement validator**

Create `D:\prj\uav_mission_planner\src\domain\validator.js`:

```js
import { findRoute } from './mission.js';
import { getTrainingTemplate } from './templates.js';

export function validateTaskPackage(taskPackage) {
  const issues = [];
  validateMapRef(taskPackage, issues);
  validateResourceSnapshots(taskPackage, issues);
  validateMissions(taskPackage, issues);
  validateRoutes(taskPackage, issues);
  const status = issues.some((issue) => issue.severity === 'error')
    ? 'blocked'
    : issues.some((issue) => issue.severity === 'warning')
      ? 'warnings'
      : 'ready';
  return { status, issues };
}

function validateMapRef(taskPackage, issues) {
  if (!taskPackage.mapRef) {
    issues.push(issue('error', '任务未引用地图。', 'taskPackage', taskPackage.metadata.name, 'mapRef', '选择一个地图库条目。'));
    return;
  }
  if (!['XYZ', 'TMS'].includes(taskPackage.mapRef.tileScheme)) {
    issues.push(issue('error', '地图瓦片方案必须是 XYZ 或 TMS。', 'map', taskPackage.mapRef.mapId, 'mapRef.tileScheme', '设置 tileScheme。'));
  }
  if (!taskPackage.mapRef.urlTemplate?.includes('{z}') || !taskPackage.mapRef.urlTemplate?.includes('{x}') || !taskPackage.mapRef.urlTemplate?.includes('{y}')) {
    issues.push(issue('error', '地图瓦片路径模板必须包含 {z}/{x}/{y}。', 'map', taskPackage.mapRef.mapId, 'mapRef.urlTemplate', '填写瓦片路径模板。'));
  }
  if (Number(taskPackage.mapRef.minZoom) > Number(taskPackage.mapRef.maxZoom)) {
    issues.push(issue('error', '地图最小缩放级别不能大于最大缩放级别。', 'map', taskPackage.mapRef.mapId, 'mapRef.minZoom', '调整缩放级别。'));
  }
}

function validateResourceSnapshots(taskPackage, issues) {
  taskPackage.resourceSnapshot.targets.forEach((target, index) => {
    if (!isFiniteNumber(target.position?.lat) || !isFiniteNumber(target.position?.lon)) {
      issues.push(issue('error', '目标点缺少经纬度。', 'target', target.id, `resourceSnapshot.targets[${index}].position`, '填写目标点坐标。'));
    }
    if (!target.intelligence) {
      issues.push(issue('warning', '目标点缺少情报说明。', 'target', target.id, `resourceSnapshot.targets[${index}].intelligence`, '补充目标情报说明。'));
    }
    if (taskPackage.mapRef?.bounds && !insideBounds(target.position, taskPackage.mapRef.bounds)) {
      issues.push(issue('error', '目标点不在地图范围内。', 'target', target.id, `resourceSnapshot.targets[${index}].position`, '调整目标点或更换地图。'));
    }
  });
}

function validateMissions(taskPackage, issues) {
  taskPackage.missions.forEach((mission, missionIndex) => {
    mission.subtasks.forEach((subtask, subtaskIndex) => {
      const template = getTrainingTemplate(subtask.template);
      template.required.forEach((field) => {
        const value = subtask[field];
        const missing = Array.isArray(value) ? value.length === 0 : !value;
        if (missing) {
          issues.push(issue('error', `${subtask.name} 缺少 ${field}。`, 'subtask', subtask.id, `missions[${missionIndex}].subtasks[${subtaskIndex}].${field}`, '绑定必需资源。'));
        }
      });
      if (subtask.routeId && !findRoute(taskPackage, subtask.routeId)) {
        issues.push(issue('error', '子任务引用的航路不存在。', 'subtask', subtask.id, `missions[${missionIndex}].subtasks[${subtaskIndex}].routeId`, '选择存在的航路。'));
      }
    });
  });
}

function validateRoutes(taskPackage, issues) {
  taskPackage.routes.forEach((route, routeIndex) => {
    if (route.waypoints.length === 0) {
      issues.push(issue('error', '航路不能为空。', 'route', route.id, `routes[${routeIndex}].waypoints`, '添加航路点。'));
    }
    route.waypoints.forEach((waypoint, waypointIndex) => {
      ['lat', 'lon', 'altitudeM', 'speedMps'].forEach((field) => {
        if (!isFiniteNumber(waypoint[field])) {
          issues.push(issue('error', `航路点缺少 ${field}。`, 'waypoint', waypoint.id, `routes[${routeIndex}].waypoints[${waypointIndex}].${field}`, '填写航路点参数。'));
        }
      });
    });
  });
}

function issue(severity, message, entityType, entityId, fieldPath, suggestedFix) {
  return { severity, message, entityType, entityId, fieldPath, suggestedFix };
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function insideBounds(position, bounds) {
  return position.lon >= bounds.west
    && position.lon <= bounds.east
    && position.lat >= bounds.south
    && position.lat <= bounds.north;
}
```

- [ ] **Step 4: Implement exporter**

Create `D:\prj\uav_mission_planner\src\domain\exporter.js`:

```js
import { validateTaskPackage } from './validator.js';

export function buildPlanningExport(taskPackage) {
  const report = validateTaskPackage(taskPackage);
  if (report.status === 'blocked') {
    return {
      fileName: `${taskPackage.metadata.name}.planning.json`,
      json: null,
      text: '',
      report
    };
  }
  const json = {
    metadata: { ...taskPackage.metadata },
    mapRef: taskPackage.mapRef ? { ...taskPackage.mapRef } : null,
    resources: {
      airports: taskPackage.resourceSnapshot.airports.map(cloneObject),
      groundStations: taskPackage.resourceSnapshot.groundStations.map(cloneObject),
      targets: taskPackage.resourceSnapshot.targets.map(cloneObject)
    },
    missions: taskPackage.missions.map(cloneObject),
    routes: taskPackage.routes.map(cloneObject),
    validation: report
  };
  return {
    fileName: `${taskPackage.metadata.name}.planning.json`,
    json,
    text: JSON.stringify(json, null, 2),
    report
  };
}

function cloneObject(value) {
  return JSON.parse(JSON.stringify(value));
}
```

- [ ] **Step 5: Run validation/export tests and full tests**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\validation-export.test.js
npm test
```

Expected: both commands PASS with `# fail 0`.

- [ ] **Step 6: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/src/domain/validator.js uav_mission_planner/src/domain/exporter.js uav_mission_planner/tests/validation-export.test.js
git commit -m "feat: validate and export planning json"
```

---

### Task 5: Tile Source and Geo Helpers

**Files:**
- Create: `D:\prj\uav_mission_planner\src\map\tileSource.js`
- Create: `D:\prj\uav_mission_planner\src\map\geo.js`
- Create: `D:\prj\uav_mission_planner\tests\tile-geo.test.js`

- [ ] **Step 1: Write tile and geo tests**

Create `D:\prj\uav_mission_planner\tests\tile-geo.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTileSource, getTileUrl } from '../src/map/tileSource.js';
import { haversineKm, latLonToWorld, worldToLatLon } from '../src/map/geo.js';

test('builds XYZ tile URLs from a template', () => {
  const source = createTileSource({
    tileScheme: 'XYZ',
    urlTemplate: 'tiles/coast/{z}/{x}/{y}.png',
    minZoom: 8,
    maxZoom: 14
  });
  assert.equal(getTileUrl(source, { z: 10, x: 850, y: 430 }), 'tiles/coast/10/850/430.png');
});

test('builds TMS tile URLs by flipping y', () => {
  const source = createTileSource({
    tileScheme: 'TMS',
    urlTemplate: 'tiles/tms/{z}/{x}/{y}.jpg',
    minZoom: 0,
    maxZoom: 3
  });
  assert.equal(getTileUrl(source, { z: 3, x: 2, y: 1 }), 'tiles/tms/3/2/6.jpg');
});

test('round trips lat/lon through web mercator world coordinates', () => {
  const original = { lat: 24.8, lon: 122.1 };
  const world = latLonToWorld(original, 10);
  const restored = worldToLatLon(world, 10);
  assert.equal(Number(restored.lat.toFixed(4)), 24.8);
  assert.equal(Number(restored.lon.toFixed(4)), 122.1);
});

test('computes approximate distance in kilometers', () => {
  const km = haversineKm({ lat: 24.2, lon: 121.8 }, { lat: 24.8, lon: 122.2 });
  assert.equal(Math.round(km), 78);
});
```

- [ ] **Step 2: Run tile/geo tests and verify they fail**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\tile-geo.test.js
```

Expected: FAIL with `Cannot find module '../src/map/tileSource.js'`.

- [ ] **Step 3: Implement tile source adapter**

Create `D:\prj\uav_mission_planner\src\map\tileSource.js`:

```js
export function createTileSource(mapRef) {
  if (!['XYZ', 'TMS'].includes(mapRef.tileScheme)) {
    throw new Error(`Unsupported tile scheme: ${mapRef.tileScheme}`);
  }
  return {
    tileScheme: mapRef.tileScheme,
    urlTemplate: mapRef.urlTemplate,
    minZoom: Number(mapRef.minZoom),
    maxZoom: Number(mapRef.maxZoom)
  };
}

export function getTileUrl(source, tile) {
  const y = source.tileScheme === 'TMS' ? flipTmsY(tile.z, tile.y) : tile.y;
  return source.urlTemplate
    .replace('{z}', String(tile.z))
    .replace('{x}', String(tile.x))
    .replace('{y}', String(y));
}

export function clampZoom(source, zoom) {
  return Math.max(source.minZoom, Math.min(source.maxZoom, zoom));
}

function flipTmsY(z, y) {
  return (2 ** z - 1) - y;
}
```

- [ ] **Step 4: Implement geo helpers**

Create `D:\prj\uav_mission_planner\src\map\geo.js`:

```js
const TILE_SIZE = 256;
const EARTH_RADIUS_KM = 6371;

export function latLonToWorld(position, zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const latRad = toRadians(position.lat);
  return {
    x: ((position.lon + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + Math.sin(latRad)) / (1 - Math.sin(latRad))) / (4 * Math.PI)) * scale
  };
}

export function worldToLatLon(point, zoom) {
  const scale = TILE_SIZE * 2 ** zoom;
  const lon = (point.x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * point.y) / scale;
  const lat = toDegrees(Math.atan(Math.sinh(n)));
  return { lat, lon };
}

export function haversineKm(a, b) {
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lon - a.lon);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);
  const h = Math.sin(dLat / 2) ** 2
    + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function routeDistanceKm(waypoints) {
  let total = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    total += haversineKm(waypoints[i - 1], waypoints[i]);
  }
  return total;
}

function toRadians(degrees) {
  return degrees * Math.PI / 180;
}

function toDegrees(radians) {
  return radians * 180 / Math.PI;
}
```

- [ ] **Step 5: Run tile/geo tests and full tests**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\tile-geo.test.js
npm test
```

Expected: both commands PASS with `# fail 0`.

- [ ] **Step 6: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/src/map/tileSource.js uav_mission_planner/src/map/geo.js uav_mission_planner/tests/tile-geo.test.js
git commit -m "feat: add offline tile and geo helpers"
```

---

### Task 6: View Model and Workbench Panels

**Files:**
- Create: `D:\prj\uav_mission_planner\src\ui\viewModel.js`
- Create: `D:\prj\uav_mission_planner\src\ui\panels.js`
- Modify: `D:\prj\uav_mission_planner\src\main.js`
- Modify: `D:\prj\uav_mission_planner\src\styles.css`
- Create: `D:\prj\uav_mission_planner\tests\viewModel.test.js`

- [ ] **Step 1: Write view model tests**

Create `D:\prj\uav_mission_planner\tests\viewModel.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSampleTaskPackage } from '../src/domain/samples.js';
import { createWorkbenchViewModel } from '../src/ui/viewModel.js';

test('creates resource tabs and mission summary', () => {
  const { library, taskPackage } = createSampleTaskPackage();
  const vm = createWorkbenchViewModel({
    library,
    taskPackage,
    activeLibrary: 'targets',
    selectedId: 'target_001',
    mode: 'Select'
  });
  assert.equal(vm.resourceTabs.length, 4);
  assert.equal(vm.activeResources[0].id, 'target_001');
  assert.equal(vm.missionTree[0].name, '海岸线侦察训练');
  assert.equal(vm.readiness.status, 'ready');
});

test('summarizes route distance and waypoint count', () => {
  const { library, taskPackage } = createSampleTaskPackage();
  const vm = createWorkbenchViewModel({
    library,
    taskPackage,
    activeLibrary: 'maps',
    selectedId: 'route_recon',
    mode: 'Route'
  });
  assert.equal(vm.routeSummaries[0].waypointCount, 3);
  assert.equal(vm.routeSummaries[0].distanceKm > 0, true);
});
```

- [ ] **Step 2: Run view model tests and verify they fail**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\viewModel.test.js
```

Expected: FAIL with `Cannot find module '../src/ui/viewModel.js'`.

- [ ] **Step 3: Implement view model**

Create `D:\prj\uav_mission_planner\src\ui\viewModel.js`:

```js
import { routeDistanceKm } from '../map/geo.js';
import { validateTaskPackage } from '../domain/validator.js';

const RESOURCE_TABS = [
  { id: 'maps', label: '地图库' },
  { id: 'airports', label: '机场库' },
  { id: 'groundStations', label: '地面站库' },
  { id: 'targets', label: '目标点' }
];

export function createWorkbenchViewModel(state) {
  const readiness = validateTaskPackage(state.taskPackage);
  return {
    appStatus: `${state.mode} / ${readiness.status}`,
    resourceTabs: RESOURCE_TABS,
    activeLibrary: state.activeLibrary,
    activeResources: state.library[state.activeLibrary],
    missionTree: state.taskPackage.missions.map((mission) => ({
      id: mission.id,
      name: mission.name,
      subtasks: mission.subtasks.map((subtask) => ({
        id: subtask.id,
        name: subtask.name,
        template: subtask.template,
        routeId: subtask.routeId,
        targetIds: subtask.targetIds
      }))
    })),
    routeSummaries: state.taskPackage.routes.map((route) => ({
      id: route.id,
      name: route.name,
      waypointCount: route.waypoints.length,
      distanceKm: routeDistanceKm(route.waypoints)
    })),
    selectedId: state.selectedId,
    mode: state.mode,
    readiness
  };
}
```

- [ ] **Step 4: Implement panels**

Create `D:\prj\uav_mission_planner\src\ui\panels.js`:

```js
export function renderResourcePanel(container, viewModel, handlers) {
  container.innerHTML = `
    <h2>资源库</h2>
    <div class="tabs">
      ${viewModel.resourceTabs.map((tab) => `
        <button type="button" class="${tab.id === viewModel.activeLibrary ? 'active' : ''}" data-library="${tab.id}">
          ${tab.label}
        </button>
      `).join('')}
    </div>
    <input class="search" placeholder="搜索资源" aria-label="搜索资源">
    <div class="list">
      ${viewModel.activeResources.map((resource) => `
        <button type="button" class="list-item" data-resource-id="${resource.id}">
          <strong>${resource.name}</strong>
          <span>${resource.id}</span>
        </button>
      `).join('')}
    </div>
  `;
  container.querySelectorAll('[data-library]').forEach((button) => {
    button.addEventListener('click', () => handlers.onLibraryChange(button.dataset.library));
  });
  container.querySelectorAll('[data-resource-id]').forEach((button) => {
    button.addEventListener('click', () => handlers.onSelect(button.dataset.resourceId));
  });
}

export function renderMissionPanel(container, viewModel, handlers) {
  container.innerHTML = `
    <h2>任务管理</h2>
    <div class="button-row">
      <button type="button" data-action="new-recon">侦察巡逻</button>
      <button type="button" data-action="new-route">新增航路点</button>
    </div>
    <section class="section">
      <h3>任务树</h3>
      ${viewModel.missionTree.map((mission) => `
        <div class="tree-node">
          <strong>${mission.name}</strong>
          ${mission.subtasks.map((subtask) => `<div class="tree-child">${subtask.name} / ${subtask.routeId}</div>`).join('')}
        </div>
      `).join('')}
    </section>
    <section class="section">
      <h3>航路摘要</h3>
      ${viewModel.routeSummaries.map((route) => `
        <button type="button" class="list-item" data-route-id="${route.id}">
          <strong>${route.name}</strong>
          <span>${route.waypointCount} 点 / ${route.distanceKm.toFixed(1)} km</span>
        </button>
      `).join('')}
    </section>
    <section class="section">
      <h3>校验</h3>
      <div class="readiness ${viewModel.readiness.status}">${viewModel.readiness.status}</div>
      ${viewModel.readiness.issues.map((issue) => `
        <button type="button" class="issue ${issue.severity}" data-entity-id="${issue.entityId}">
          ${issue.message}
        </button>
      `).join('')}
    </section>
  `;
  container.querySelector('[data-action="new-route"]')?.addEventListener('click', handlers.onAddRoutePoint);
  container.querySelectorAll('[data-route-id]').forEach((button) => {
    button.addEventListener('click', () => handlers.onSelect(button.dataset.routeId));
  });
  container.querySelectorAll('[data-entity-id]').forEach((button) => {
    button.addEventListener('click', () => handlers.onSelect(button.dataset.entityId));
  });
}
```

- [ ] **Step 5: Wire panels in main**

Replace `D:\prj\uav_mission_planner\src\main.js` with:

```js
import { addWaypoint } from './domain/mission.js';
import { createSampleTaskPackage } from './domain/samples.js';
import { renderMissionPanel, renderResourcePanel } from './ui/panels.js';
import { createWorkbenchViewModel } from './ui/viewModel.js';

export const appName = 'UAV Mission Planner';

export function createInitialAppState() {
  const sample = createSampleTaskPackage();
  return {
    library: sample.library,
    taskPackage: sample.taskPackage,
    activeLibrary: 'maps',
    mode: 'Select',
    selectedId: null,
    dirty: false
  };
}

if (typeof document !== 'undefined') {
  let state = createInitialAppState();
  const root = document.querySelector('#app');
  root.innerHTML = `
    <header class="topbar">
      <strong>${appName}</strong>
      <nav class="actions">
        <button type="button" id="newTask">新建任务</button>
        <button type="button" id="openTask">打开任务包</button>
        <button type="button" id="saveTask">保存任务包</button>
        <button type="button" id="exportTask">导出 JSON</button>
      </nav>
      <span id="status" class="status"></span>
    </header>
    <main class="workbench">
      <aside id="resources" class="panel"></aside>
      <section class="map-panel">
        <div class="toolbar">
          <button type="button" data-mode="Select">选择</button>
          <button type="button" data-mode="Target">目标点</button>
          <button type="button" data-mode="Route">航路</button>
          <button type="button" data-mode="Measure">测距</button>
          <button type="button" data-mode="Inspect">检查</button>
        </div>
        <canvas id="map" width="960" height="640"></canvas>
      </section>
      <aside id="missions" class="panel"></aside>
    </main>
  `;

  function render() {
    const vm = createWorkbenchViewModel(state);
    document.querySelector('#status').textContent = vm.appStatus;
    renderResourcePanel(document.querySelector('#resources'), vm, {
      onLibraryChange(activeLibrary) {
        state = { ...state, activeLibrary };
        render();
      },
      onSelect(selectedId) {
        state = { ...state, selectedId };
        render();
      }
    });
    renderMissionPanel(document.querySelector('#missions'), vm, {
      onSelect(selectedId) {
        state = { ...state, selectedId };
        render();
      },
      onAddRoutePoint() {
        state = {
          ...state,
          taskPackage: addWaypoint(state.taskPackage, 'route_recon', {
            id: `wp_${String(Date.now()).slice(-5)}`,
            lat: 24.5,
            lon: 122.0,
            altitudeM: 1200,
            speedMps: 35,
            action: 'survey'
          }),
          dirty: true
        };
        render();
      }
    });
  }

  document.querySelectorAll('[data-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      state = { ...state, mode: button.dataset.mode };
      render();
    });
  });

  render();
}
```

- [ ] **Step 6: Extend CSS for panels**

Append to `D:\prj\uav_mission_planner\src\styles.css`:

```css
h2,
h3 {
  margin: 0 0 10px;
}

h2 {
  font-size: 16px;
}

h3 {
  color: #475569;
  font-size: 13px;
}

.tabs,
.button-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.tabs button.active,
.toolbar button.active {
  border-color: #2563eb;
  color: #1d4ed8;
  background: #dbeafe;
}

.search {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 7px 9px;
  margin-bottom: 10px;
}

.list {
  display: grid;
  gap: 8px;
}

.list-item,
.issue {
  width: 100%;
  display: grid;
  gap: 3px;
  text-align: left;
}

.list-item span,
.tree-child {
  color: #64748b;
  font-size: 12px;
}

.section {
  border-top: 1px solid #e2e8f0;
  margin-top: 12px;
  padding-top: 12px;
}

.tree-node {
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 8px;
  background: #f8fafc;
}

.tree-child {
  margin-left: 10px;
  margin-top: 6px;
}

.readiness {
  border-radius: 6px;
  padding: 7px 9px;
  margin-bottom: 8px;
}

.readiness.ready {
  color: #166534;
  background: #dcfce7;
}

.readiness.warnings {
  color: #9a3412;
  background: #ffedd5;
}

.readiness.blocked,
.issue.error {
  color: #991b1b;
  background: #fee2e2;
}

.issue.warning {
  color: #9a3412;
  background: #ffedd5;
}
```

- [ ] **Step 7: Run view model tests, full tests, and manual check**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\viewModel.test.js
npm test
python -m http.server 5174
```

Open `http://localhost:5174`. Expected: resource tabs show map/airport/station/target resources, mission panel shows task tree, route summary, and validation status.

- [ ] **Step 8: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/src/ui uav_mission_planner/src/main.js uav_mission_planner/src/styles.css uav_mission_planner/tests/viewModel.test.js
git commit -m "feat: render mission planning workbench panels"
```

---

### Task 7: Map State, Canvas Rendering, and Route Editing

**Files:**
- Create: `D:\prj\uav_mission_planner\src\map\mapState.js`
- Create: `D:\prj\uav_mission_planner\src\map\mapCanvas.js`
- Modify: `D:\prj\uav_mission_planner\src\main.js`
- Create: `D:\prj\uav_mission_planner\tests\mapState.test.js`

- [ ] **Step 1: Write map state tests**

Create `D:\prj\uav_mission_planner\tests\mapState.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMapViewport, latLonToCanvas, canvasToLatLon, hitTestWaypoints } from '../src/map/mapState.js';
import { createSampleTaskPackage } from '../src/domain/samples.js';

test('converts route waypoint coordinates to canvas and back', () => {
  const viewport = createMapViewport({ center: { lat: 24.8, lon: 122.1 }, zoom: 10, width: 960, height: 640 });
  const original = { lat: 24.8, lon: 122.1 };
  const point = latLonToCanvas(original, viewport);
  const restored = canvasToLatLon(point, viewport);
  assert.equal(Number(restored.lat.toFixed(4)), 24.8);
  assert.equal(Number(restored.lon.toFixed(4)), 122.1);
});

test('hit tests waypoints near a canvas point', () => {
  const { taskPackage } = createSampleTaskPackage();
  const viewport = createMapViewport({ center: { lat: 24.8, lon: 122.1 }, zoom: 10, width: 960, height: 640 });
  const waypoint = taskPackage.routes[0].waypoints[1];
  const point = latLonToCanvas(waypoint, viewport);
  const hit = hitTestWaypoints(taskPackage, viewport, { x: point.x + 2, y: point.y + 2 }, 8);
  assert.equal(hit.routeId, 'route_recon');
  assert.equal(hit.waypointId, 'wp_002');
});
```

- [ ] **Step 2: Run map state tests and verify they fail**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\mapState.test.js
```

Expected: FAIL with `Cannot find module '../src/map/mapState.js'`.

- [ ] **Step 3: Implement map state helpers**

Create `D:\prj\uav_mission_planner\src\map\mapState.js`:

```js
import { latLonToWorld, worldToLatLon } from './geo.js';

export function createMapViewport({ center, zoom, width, height }) {
  return { center, zoom, width, height };
}

export function latLonToCanvas(position, viewport) {
  const centerWorld = latLonToWorld(viewport.center, viewport.zoom);
  const pointWorld = latLonToWorld(position, viewport.zoom);
  return {
    x: viewport.width / 2 + (pointWorld.x - centerWorld.x),
    y: viewport.height / 2 + (pointWorld.y - centerWorld.y)
  };
}

export function canvasToLatLon(point, viewport) {
  const centerWorld = latLonToWorld(viewport.center, viewport.zoom);
  return worldToLatLon({
    x: centerWorld.x + point.x - viewport.width / 2,
    y: centerWorld.y + point.y - viewport.height / 2
  }, viewport.zoom);
}

export function hitTestWaypoints(taskPackage, viewport, point, radiusPx = 8) {
  for (const route of taskPackage.routes) {
    for (const waypoint of route.waypoints) {
      const canvasPoint = latLonToCanvas(waypoint, viewport);
      const distance = Math.hypot(point.x - canvasPoint.x, point.y - canvasPoint.y);
      if (distance <= radiusPx) {
        return { routeId: route.id, waypointId: waypoint.id };
      }
    }
  }
  return null;
}
```

- [ ] **Step 4: Implement canvas renderer**

Create `D:\prj\uav_mission_planner\src\map\mapCanvas.js`:

```js
import { createTileSource, getTileUrl } from './tileSource.js';
import { latLonToCanvas } from './mapState.js';

export function drawMap(canvas, state, viewport) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFallbackGrid(ctx, canvas);
  if (state.taskPackage.mapRef) {
    drawTileLabels(ctx, canvas, state.taskPackage.mapRef);
  }
  drawGroundStations(ctx, viewport, state.taskPackage.resourceSnapshot.groundStations);
  drawTargets(ctx, viewport, state.taskPackage.resourceSnapshot.targets);
  drawRoutes(ctx, viewport, state.taskPackage.routes, state.selectedId);
}

function drawFallbackGrid(ctx, canvas) {
  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  for (let x = 0; x <= canvas.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawTileLabels(ctx, canvas, mapRef) {
  const source = createTileSource(mapRef);
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.fillRect(12, 12, 330, 34);
  ctx.fillStyle = '#334155';
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.fillText(`离线瓦片：${getTileUrl(source, { z: source.minZoom, x: 0, y: 0 })}`, 22, 34);
}

function drawGroundStations(ctx, viewport, stations) {
  stations.forEach((station) => {
    const point = latLonToCanvas(station.position, viewport);
    ctx.strokeStyle = 'rgba(22,101,52,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(point.x, point.y, Math.max(24, station.communicationRadiusKm * 1.5), 0, Math.PI * 2);
    ctx.stroke();
    drawMarker(ctx, point, '#16a34a', station.name);
  });
}

function drawTargets(ctx, viewport, targets) {
  targets.forEach((target) => {
    drawMarker(ctx, latLonToCanvas(target.position, viewport), '#dc2626', target.name);
  });
}

function drawRoutes(ctx, viewport, routes, selectedId) {
  routes.forEach((route) => {
    ctx.strokeStyle = route.id === selectedId ? '#1d4ed8' : '#2563eb';
    ctx.lineWidth = route.id === selectedId ? 3 : 2;
    ctx.beginPath();
    route.waypoints.forEach((waypoint, index) => {
      const point = latLonToCanvas(waypoint, viewport);
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();
    route.waypoints.forEach((waypoint) => {
      const color = waypoint.id === selectedId ? '#f59e0b' : '#2563eb';
      drawMarker(ctx, latLonToCanvas(waypoint, viewport), color, waypoint.id);
    });
  });
}

function drawMarker(ctx, point, color, label) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = '12px "Segoe UI", sans-serif';
  ctx.fillText(label, point.x + 9, point.y - 8);
}
```

- [ ] **Step 5: Wire canvas rendering and route click editing in main**

Modify imports and browser block in `D:\prj\uav_mission_planner\src\main.js`:

```js
import { addWaypoint, updateWaypoint } from './domain/mission.js';
import { createSampleTaskPackage } from './domain/samples.js';
import { canvasToLatLon, createMapViewport, hitTestWaypoints } from './map/mapState.js';
import { drawMap } from './map/mapCanvas.js';
import { renderMissionPanel, renderResourcePanel } from './ui/panels.js';
import { createWorkbenchViewModel } from './ui/viewModel.js';
```

Inside `createInitialAppState`, add `viewport`:

```js
viewport: createMapViewport({ center: { lat: 24.8, lon: 122.1 }, zoom: 10, width: 960, height: 640 }),
```

Inside `render()`, after panel rendering, add:

```js
drawMap(document.querySelector('#map'), state, state.viewport);
```

After mode event wiring, add:

```js
const canvas = document.querySelector('#map');
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const point = {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height)
  };
  const hit = hitTestWaypoints(state.taskPackage, state.viewport, point, 8);
  if (hit) {
    state = { ...state, selectedId: hit.waypointId };
    render();
    return;
  }
  if (state.mode === 'Route') {
    const position = canvasToLatLon(point, state.viewport);
    state = {
      ...state,
      selectedId: null,
      dirty: true,
      taskPackage: addWaypoint(state.taskPackage, 'route_recon', {
        id: `wp_${String(Date.now()).slice(-5)}`,
        lat: Number(position.lat.toFixed(6)),
        lon: Number(position.lon.toFixed(6)),
        altitudeM: 1200,
        speedMps: 35,
        action: 'survey'
      })
    };
    render();
  }
});

canvas.addEventListener('dblclick', (event) => {
  const rect = canvas.getBoundingClientRect();
  const point = {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height)
  };
  const hit = hitTestWaypoints(state.taskPackage, state.viewport, point, 8);
  if (!hit) return;
  state = {
    ...state,
    dirty: true,
    taskPackage: updateWaypoint(state.taskPackage, hit.routeId, hit.waypointId, { altitudeM: 1500 })
  };
  render();
});
```

- [ ] **Step 6: Run map state tests, full tests, and manual check**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\mapState.test.js
npm test
python -m http.server 5174
```

Open `http://localhost:5174`. Expected: canvas shows resource markers, coverage circle, route line, waypoint markers. Click `航路`, then click the map; a new waypoint appears on the route. Double-click a waypoint; the data changes and validation stays ready.

- [ ] **Step 7: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/src/map/mapState.js uav_mission_planner/src/map/mapCanvas.js uav_mission_planner/src/main.js uav_mission_planner/tests/mapState.test.js
git commit -m "feat: render map and edit routes"
```

---

### Task 8: Browser File Save, Open, and Planning Export Actions

**Files:**
- Create: `D:\prj\uav_mission_planner\src\storage\files.js`
- Modify: `D:\prj\uav_mission_planner\src\main.js`
- Create: `D:\prj\uav_mission_planner\tests\storage.test.js`

- [ ] **Step 1: Write storage helper tests**

Create `D:\prj\uav_mission_planner\tests\storage.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeJsonFile, parseJsonText } from '../src/storage/files.js';

test('serializes JSON with two-space indentation', () => {
  const result = serializeJsonFile({ name: 'demo' });
  assert.equal(result, '{\n  "name": "demo"\n}');
});

test('parses valid JSON text', () => {
  const value = parseJsonText('{"name":"demo"}');
  assert.deepEqual(value, { name: 'demo' });
});

test('throws a clear error for invalid JSON text', () => {
  assert.throws(() => parseJsonText('{bad'), /Invalid JSON file/);
});
```

- [ ] **Step 2: Run storage tests and verify they fail**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\storage.test.js
```

Expected: FAIL with `Cannot find module '../src/storage/files.js'`.

- [ ] **Step 3: Implement storage helpers**

Create `D:\prj\uav_mission_planner\src\storage\files.js`:

```js
export function serializeJsonFile(value) {
  return JSON.stringify(value, null, 2);
}

export function parseJsonText(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Invalid JSON file: ${error.message}`);
  }
}

export function downloadTextFile(fileName, text) {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export async function readFileAsText(file) {
  return file.text();
}
```

- [ ] **Step 4: Wire save/open/export buttons**

Modify imports in `D:\prj\uav_mission_planner\src\main.js`:

```js
import { buildPlanningExport } from './domain/exporter.js';
import { addWaypoint, updateWaypoint } from './domain/mission.js';
import { createSampleTaskPackage } from './domain/samples.js';
import { canvasToLatLon, createMapViewport, hitTestWaypoints } from './map/mapState.js';
import { drawMap } from './map/mapCanvas.js';
import { downloadTextFile, parseJsonText, readFileAsText, serializeJsonFile } from './storage/files.js';
import { renderMissionPanel, renderResourcePanel } from './ui/panels.js';
import { createWorkbenchViewModel } from './ui/viewModel.js';
```

Replace the top bar HTML inside `root.innerHTML` with:

```js
<header class="topbar">
  <strong>${appName}</strong>
  <nav class="actions">
    <button type="button" id="newTask">新建任务</button>
    <label class="file-button">
      打开任务包
      <input id="openTaskFile" type="file" accept="application/json,.json">
    </label>
    <button type="button" id="saveTask">保存任务包</button>
    <button type="button" id="exportTask">导出 JSON</button>
  </nav>
  <span id="status" class="status"></span>
</header>
```

Add event handlers after `render();`:

```js
document.querySelector('#newTask').addEventListener('click', () => {
  state = createInitialAppState();
  render();
});

document.querySelector('#saveTask').addEventListener('click', () => {
  downloadTextFile(
    `${state.taskPackage.metadata.name}.task-package.json`,
    serializeJsonFile(state.taskPackage)
  );
  state = { ...state, dirty: false };
  render();
});

document.querySelector('#exportTask').addEventListener('click', () => {
  const bundle = buildPlanningExport(state.taskPackage);
  if (bundle.report.status === 'blocked') {
    window.alert('存在阻塞错误，无法导出规划 JSON。请查看右侧校验列表。');
    return;
  }
  downloadTextFile(bundle.fileName, bundle.text);
});

document.querySelector('#openTaskFile').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const text = await readFileAsText(file);
  state = {
    ...state,
    taskPackage: parseJsonText(text),
    selectedId: null,
    dirty: false
  };
  render();
});
```

- [ ] **Step 5: Add file button styles**

Append to `D:\prj\uav_mission_planner\src\styles.css`:

```css
.file-button {
  display: inline-flex;
  align-items: center;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  padding: 6px 10px;
  cursor: pointer;
}

.file-button input {
  display: none;
}
```

- [ ] **Step 6: Run storage tests, full tests, and manual check**

Run:

```powershell
cd D:\prj\uav_mission_planner
node --test tests\storage.test.js
npm test
python -m http.server 5174
```

Open `http://localhost:5174`. Expected: `保存任务包` downloads `.task-package.json`; `导出 JSON` downloads `.planning.json`; opening the saved task package restores the mission tree and route.

- [ ] **Step 7: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/src/storage/files.js uav_mission_planner/src/main.js uav_mission_planner/src/styles.css uav_mission_planner/tests/storage.test.js
git commit -m "feat: save open and export task packages"
```

---

### Task 9: README and Final Verification

**Files:**
- Create: `D:\prj\uav_mission_planner\README.md`
- Modify: `D:\prj\uav_mission_planner\src\styles.css`

- [ ] **Step 1: Create README**

Create `D:\prj\uav_mission_planner\README.md`:

```md
# UAV Mission Planner

本项目是无人机训练模拟器任务规划软件的首版本地浏览器工具。

## 运行

```powershell
cd D:\prj\uav_mission_planner
python -m http.server 5174
```

打开 `http://localhost:5174`。

## 测试

```powershell
cd D:\prj\uav_mission_planner
npm test
```

## 首版能力

- 管理地图库、机场库、地面站库和目标点。
- 支持离线 XYZ/TMS 瓦片路径模板。
- 使用训练科目模板创建任务和子任务。
- 在地图工作台显示资源、通信覆盖圈、航路和航路点。
- 在航路模式下点击地图新增航路点。
- 保存和打开任务包 JSON。
- 校验任务包并导出规划 JSON。

## 离线瓦片路径

地图库使用 `{z}/{x}/{y}` 路径模板，例如：

```text
tiles/coast/{z}/{x}/{y}.png
```

TMS 瓦片会在加载时翻转 y 坐标。

## 手工验收

1. 打开 `http://localhost:5174`。
2. 确认左侧资源库显示地图库、机场库、地面站库和目标点。
3. 确认地图区域显示示例目标、地面站覆盖圈和航路。
4. 点击 `航路` 模式，再点击地图，确认新增航路点。
5. 点击 `保存任务包`，确认下载 `.task-package.json`。
6. 点击 `打开任务包` 并选择刚保存的文件，确认任务恢复。
7. 点击 `导出 JSON`，确认下载 `.planning.json`。
```

- [ ] **Step 2: Add responsive CSS polish**

Append to `D:\prj\uav_mission_planner\src\styles.css`:

```css
@media (max-width: 1100px) {
  .workbench {
    grid-template-columns: 240px minmax(320px, 1fr);
  }

  #missions {
    grid-column: 1 / -1;
  }
}

@media (max-width: 760px) {
  .topbar {
    height: auto;
    min-height: 52px;
    align-items: flex-start;
    flex-direction: column;
    padding: 10px;
  }

  .actions {
    margin-left: 0;
    flex-wrap: wrap;
  }

  .workbench {
    height: auto;
    grid-template-columns: 1fr;
  }

  .map-panel {
    min-height: 520px;
  }
}
```

- [ ] **Step 3: Run final automated tests**

Run:

```powershell
cd D:\prj\uav_mission_planner
npm test
```

Expected: PASS with `# fail 0`.

- [ ] **Step 4: Run final manual acceptance**

Run:

```powershell
cd D:\prj\uav_mission_planner
python -m http.server 5174
```

Manual checks:

- Open `http://localhost:5174`.
- Confirm the first screen is the map-centered workbench.
- Confirm resource tabs switch between maps, airports, ground stations, and targets.
- Confirm validation status is `Select / ready` on the sample task.
- Click `航路`, then click the map. Confirm a new waypoint appears.
- Click `保存任务包`. Confirm a `.task-package.json` file downloads.
- Click `打开任务包` and select the saved file. Confirm the route and mission tree reload.
- Click `导出 JSON`. Confirm a `.planning.json` file downloads.

- [ ] **Step 5: Commit**

Run inside a valid git repository:

```powershell
git add uav_mission_planner/README.md uav_mission_planner/src/styles.css
git commit -m "docs: add uav mission planner handoff"
```

---

## Self-Review

Spec coverage:

- New standalone product: Task 1 creates `D:\prj\uav_mission_planner`.
- Local browser tool: Tasks 1, 8, and 9 provide static browser execution and file import/export.
- Resource libraries: Task 2 implements maps, airports, ground stations, and targets; Task 6 renders them.
- Offline XYZ/TMS tiles: Task 5 implements tile source generation; Task 7 shows map source information on canvas.
- Target intelligence: Task 2 models `intelligence`; Task 4 warns when it is missing.
- Mission, subtasks, routes: Task 3 implements model and templates; Task 6 renders mission tree; Task 7 edits route waypoints.
- Save/open task package JSON: Task 8 implements browser file actions.
- Planning JSON export: Task 4 implements exporter; Task 8 wires button.
- Validation and issue paths: Task 4 implements validation report; Task 6 renders issues.
- Tests: Tasks 1 through 8 add automated tests for smoke, resources, mission, validation/export, tiles/geo, view model, map state, and storage.
- Manual acceptance: Task 9 provides final checks.

Plan checks:

- No task depends on a file that is not created in an earlier step or the same step.
- Each code-bearing task writes a failing test before implementation.
- UI rendering is scoped to vanilla browser APIs to avoid package installation and network access.
- Commit commands are included but marked for valid git repositories because the current workspace is not one.
