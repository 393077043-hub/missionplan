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
