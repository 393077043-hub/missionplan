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
