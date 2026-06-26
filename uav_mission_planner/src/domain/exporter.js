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
