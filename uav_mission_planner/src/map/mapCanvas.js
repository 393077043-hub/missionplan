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
