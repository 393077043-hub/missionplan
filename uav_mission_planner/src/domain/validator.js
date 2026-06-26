import { findRoute } from './mission.js';
import { getTrainingTemplate } from './templates.js';

export function validateTaskPackage(taskPackage) {
  const issues = [];
  validateMapRef(taskPackage, issues);
  validateResourceSnapshots(taskPackage, issues);
  validateMissions(taskPackage, issues);
  validateRoutes(taskPackage, issues);
  const status = issues.some((item) => item.severity === 'error')
    ? 'blocked'
    : issues.some((item) => item.severity === 'warning')
      ? 'warnings'
      : 'ready';
  return { status, issues };
}

function validateMapRef(taskPackage, issues) {
  if (!taskPackage.mapRef) {
    issues.push(issue('error', '任务未引用地图。', 'taskPackage', taskPackage.metadata.name, 'mapRef', '选择一个地图库条目。'));
    return;
  }
  if (!['XYZ', 'TMS'].includes(taskPackage.mapRef.tileScheme)) {
    issues.push(issue('error', '地图瓦片方案必须是 XYZ 或 TMS。', 'map', taskPackage.mapRef.mapId, 'mapRef.tileScheme', '设置 tileScheme。'));
  }
  if (!taskPackage.mapRef.urlTemplate?.includes('{z}') || !taskPackage.mapRef.urlTemplate?.includes('{x}') || !taskPackage.mapRef.urlTemplate?.includes('{y}')) {
    issues.push(issue('error', '地图瓦片路径模板必须包含 {z}/{x}/{y}。', 'map', taskPackage.mapRef.mapId, 'mapRef.urlTemplate', '填写瓦片路径模板。'));
  }
  if (Number(taskPackage.mapRef.minZoom) > Number(taskPackage.mapRef.maxZoom)) {
    issues.push(issue('error', '地图最小缩放级别不能大于最大缩放级别。', 'map', taskPackage.mapRef.mapId, 'mapRef.minZoom', '调整缩放级别。'));
  }
}

function validateResourceSnapshots(taskPackage, issues) {
  taskPackage.resourceSnapshot.targets.forEach((target, index) => {
    if (!isFiniteNumber(target.position?.lat) || !isFiniteNumber(target.position?.lon)) {
      issues.push(issue('error', '目标点缺少经纬度。', 'target', target.id, `resourceSnapshot.targets[${index}].position`, '填写目标点坐标。'));
    }
    if (!target.intelligence) {
      issues.push(issue('warning', '目标点缺少情报说明。', 'target', target.id, `resourceSnapshot.targets[${index}].intelligence`, '补充目标情报说明。'));
    }
    if (taskPackage.mapRef?.bounds && !insideBounds(target.position, taskPackage.mapRef.bounds)) {
      issues.push(issue('error', '目标点不在地图范围内。', 'target', target.id, `resourceSnapshot.targets[${index}].position`, '调整目标点或更换地图。'));
    }
  });
}

function validateMissions(taskPackage, issues) {
  taskPackage.missions.forEach((mission, missionIndex) => {
    mission.subtasks.forEach((subtask, subtaskIndex) => {
      const template = getTrainingTemplate(subtask.template);
      template.required.forEach((field) => {
        const value = subtask[field];
        const missing = Array.isArray(value) ? value.length === 0 : !value;
        if (missing) {
          issues.push(issue('error', `${subtask.name} 缺少 ${field}。`, 'subtask', subtask.id, `missions[${missionIndex}].subtasks[${subtaskIndex}].${field}`, '绑定必需资源。'));
        }
      });
      if (subtask.routeId && !findRoute(taskPackage, subtask.routeId)) {
        issues.push(issue('error', '子任务引用的航路不存在。', 'subtask', subtask.id, `missions[${missionIndex}].subtasks[${subtaskIndex}].routeId`, '选择存在的航路。'));
      }
      validateSubtaskResourceRefs(taskPackage, subtask, missionIndex, subtaskIndex, issues);
    });
  });
}

function validateSubtaskResourceRefs(taskPackage, subtask, missionIndex, subtaskIndex, issues) {
  if (subtask.airportId && !hasSnapshot(taskPackage.resourceSnapshot.airports, subtask.airportId)) {
    issues.push(issue('error', '子任务引用的机场不存在于任务资源快照。', 'subtask', subtask.id, `missions[${missionIndex}].subtasks[${subtaskIndex}].airportId`, '选择存在的机场。'));
  }
  if (subtask.groundStationId && !hasSnapshot(taskPackage.resourceSnapshot.groundStations, subtask.groundStationId)) {
    issues.push(issue('error', '子任务引用的地面站不存在于任务资源快照。', 'subtask', subtask.id, `missions[${missionIndex}].subtasks[${subtaskIndex}].groundStationId`, '选择存在的地面站。'));
  }
  const missingTarget = subtask.targetIds.find((targetId) => !hasSnapshot(taskPackage.resourceSnapshot.targets, targetId));
  if (missingTarget) {
    issues.push(issue('error', '子任务引用的目标点不存在于任务资源快照。', 'subtask', subtask.id, `missions[${missionIndex}].subtasks[${subtaskIndex}].targetIds`, '选择存在的目标点。'));
  }
}

function validateRoutes(taskPackage, issues) {
  taskPackage.routes.forEach((route, routeIndex) => {
    if (route.waypoints.length === 0) {
      issues.push(issue('error', '航路不能为空。', 'route', route.id, `routes[${routeIndex}].waypoints`, '添加航路点。'));
    }
    route.waypoints.forEach((waypoint, waypointIndex) => {
      ['lat', 'lon', 'altitudeM', 'speedMps'].forEach((field) => {
        if (!isFiniteNumber(waypoint[field])) {
          issues.push(issue('error', `航路点缺少 ${field}。`, 'waypoint', waypoint.id, `routes[${routeIndex}].waypoints[${waypointIndex}].${field}`, '填写航路点参数。'));
        }
      });
    });
  });
}

function issue(severity, message, entityType, entityId, fieldPath, suggestedFix) {
  return { severity, message, entityType, entityId, fieldPath, suggestedFix };
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function insideBounds(position, bounds) {
  if (!position) return false;
  return position.lon >= bounds.west
    && position.lon <= bounds.east
    && position.lat >= bounds.south
    && position.lat <= bounds.north;
}

function hasSnapshot(resources, id) {
  return resources.some((resource) => resource.id === id);
}
