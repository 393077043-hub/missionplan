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
