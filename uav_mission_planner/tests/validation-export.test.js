import test from 'node:test';
import assert from 'node:assert/strict';
import { addMission, addRoute, addSubtaskFromTemplate, addWaypoint, createTaskPackage, setMapRef } from '../src/domain/mission.js';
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

test('blocks missing target position without throwing', () => {
  const { taskPackage } = createSampleTaskPackage();
  const next = {
    ...taskPackage,
    resourceSnapshot: {
      ...taskPackage.resourceSnapshot,
      targets: [{ ...taskPackage.resourceSnapshot.targets[0], position: undefined }]
    }
  };
  const report = validateTaskPackage(next);
  assert.equal(report.status, 'blocked');
  assert.equal(report.issues.some((issue) => issue.fieldPath.includes('position')), true);
});

test('blocks subtasks that reference missing resource snapshots', () => {
  let taskPackage = createTaskPackage('bad_refs');
  taskPackage = setMapRef(taskPackage, {
    mapId: 'map_coast',
    tileScheme: 'XYZ',
    urlTemplate: 'tiles/coast/{z}/{x}/{y}.png',
    minZoom: 8,
    maxZoom: 14,
    bounds: { west: 120.5, south: 23.0, east: 123.5, north: 26.0 }
  });
  taskPackage = addMission(taskPackage, { id: 'mission_001', name: '训练任务' });
  taskPackage = addRoute(taskPackage, { id: 'route_recon', name: 'Route-Recon' });
  taskPackage = addWaypoint(taskPackage, 'route_recon', {
    id: 'wp_001',
    lat: 24.8,
    lon: 122.1,
    altitudeM: 1200,
    speedMps: 35,
    action: 'survey'
  });
  taskPackage = addSubtaskFromTemplate(taskPackage, 'mission_001', 'recon_patrol', {
    id: 'subtask_001',
    airportId: 'missing_airport',
    groundStationId: 'missing_station',
    targetIds: ['missing_target'],
    routeId: 'route_recon'
  });
  const report = validateTaskPackage(taskPackage);
  assert.equal(report.status, 'blocked');
  assert.equal(report.issues.some((issue) => issue.fieldPath.endsWith('airportId')), true);
  assert.equal(report.issues.some((issue) => issue.fieldPath.endsWith('groundStationId')), true);
  assert.equal(report.issues.some((issue) => issue.fieldPath.endsWith('targetIds')), true);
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
