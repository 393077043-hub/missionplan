import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createResourceLibrary,
  upsertMap,
  upsertAirport,
  upsertGroundStation,
  upsertTarget,
  removeResource,
  findResource,
  snapshotResources
} from '../src/domain/resources.js';

test('creates empty resource library buckets', () => {
  const library = createResourceLibrary();
  assert.deepEqual(Object.keys(library), ['maps', 'airports', 'groundStations', 'targets']);
  assert.deepEqual(library.maps, []);
  assert.deepEqual(library.airports, []);
  assert.deepEqual(library.groundStations, []);
  assert.deepEqual(library.targets, []);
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

  const updated = upsertMap(library, {
    id: 'map_coast',
    name: 'Coast updated',
    tileScheme: 'XYZ',
    urlTemplate: 'tiles/coast/v2/{z}/{x}/{y}.png',
    minZoom: 7,
    maxZoom: 15,
    bounds: { west: 120, south: 22.5, east: 124, north: 26.5 },
    description: 'updated map'
  });
  assert.equal(updated.maps.length, 1);
  assert.equal(updated.maps[0].urlTemplate, 'tiles/coast/v2/{z}/{x}/{y}.png');
  assert.equal(library.maps[0].urlTemplate, 'tiles/coast/{z}/{x}/{y}.png');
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
  const updatedAirport = upsertAirport(withTarget, {
    id: 'airport_a',
    name: 'Airport A updated',
    position: { lat: 24.25, lon: 121.85, altitudeM: 25 },
    runways: ['05/23'],
    supportedAircraft: ['uav_medium'],
    description: 'updated airport'
  });
  const updatedStation = upsertGroundStation(updatedAirport, {
    id: 'gs_01',
    name: 'Station 01 updated',
    position: { lat: 24.35, lon: 121.95, altitudeM: 50 },
    communicationRadiusKm: 120,
    linkType: 'SATCOM',
    description: 'updated station'
  });
  const updatedTarget = upsertTarget(updatedStation, {
    id: 'target_001',
    name: 'Target 001 updated',
    type: 'radar',
    position: { lat: 24.85, lon: 122.25, altitudeM: 5 },
    priority: 'low',
    intelligence: 'updated intel',
    description: 'updated target'
  });
  assert.equal(original.airports.length, 0);
  assert.equal(withAirport.groundStations.length, 0);
  assert.equal(withStation.targets.length, 0);
  assert.equal(withTarget.airports[0].name, '训练机场 A');
  assert.equal(withTarget.groundStations[0].communicationRadiusKm, 80);
  assert.equal(withTarget.targets[0].priority, 'high');
  assert.equal(updatedAirport.airports.length, 1);
  assert.equal(updatedAirport.airports[0].name, 'Airport A updated');
  assert.equal(updatedStation.groundStations.length, 1);
  assert.equal(updatedStation.groundStations[0].communicationRadiusKm, 120);
  assert.equal(updatedAirport.groundStations[0].communicationRadiusKm, 80);
  assert.equal(updatedTarget.targets.length, 1);
  assert.equal(updatedTarget.targets[0].priority, 'low');
  assert.equal(updatedStation.targets[0].priority, 'high');

  const withAirportDefaults = upsertAirport(createResourceLibrary(), {
    id: 'airport_defaults',
    name: 'Airport Defaults',
    position: { lat: 24.1, lon: 121.7, altitudeM: 10 }
  });
  assert.deepEqual(withAirportDefaults.airports[0].runways, []);
  assert.deepEqual(withAirportDefaults.airports[0].supportedAircraft, []);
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

test('finds missing resources as null and rejects invalid buckets', () => {
  const library = createResourceLibrary();

  assert.equal(findResource(library, 'targets', 'missing'), null);
  assert.throws(() => findResource(library, 'unknown', 'missing'), /Unknown resource bucket: unknown/);
  assert.throws(() => removeResource(library, 'unknown', 'missing'), /Unknown resource bucket: unknown/);
});

test('snapshots referenced operational resources', () => {
  const withAirport = upsertAirport(createResourceLibrary(), {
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
  const library = upsertTarget(withStation, {
    id: 'target_001',
    name: '目标 T-001',
    type: 'vehicle',
    position: { lat: 24.8, lon: 122.2, altitudeM: 0 },
    priority: 'high',
    intelligence: '疑似机动目标',
    description: '沿海道路附近'
  });

  const snapshot = snapshotResources(library, {
    airportIds: ['airport_a', 'missing_airport'],
    groundStationIds: ['gs_01'],
    targetIds: ['target_001']
  });

  assert.deepEqual(snapshot.airports.map((airport) => airport.id), ['airport_a']);
  assert.deepEqual(snapshot.groundStations.map((station) => station.id), ['gs_01']);
  assert.deepEqual(snapshot.targets.map((target) => target.id), ['target_001']);
});

test('snapshots missing resource references as empty arrays', () => {
  assert.deepEqual(snapshotResources(createResourceLibrary(), {}), {
    airports: [],
    groundStations: [],
    targets: []
  });
});
