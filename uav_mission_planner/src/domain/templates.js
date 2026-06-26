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
