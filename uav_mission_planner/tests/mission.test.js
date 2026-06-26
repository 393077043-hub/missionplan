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
