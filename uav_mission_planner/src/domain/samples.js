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
