import test from 'node:test';
import assert from 'node:assert/strict';
import { createSampleTaskPackage } from '../src/domain/samples.js';
import { createWorkbenchViewModel } from '../src/ui/viewModel.js';

test('creates resource tabs and mission summary', () => {
  const { library, taskPackage } = createSampleTaskPackage();
  const vm = createWorkbenchViewModel({
    library,
    taskPackage,
    activeLibrary: 'targets',
    selectedId: 'target_001',
    mode: 'Select'
  });
  assert.equal(vm.resourceTabs.length, 4);
  assert.equal(vm.activeResources[0].id, 'target_001');
  assert.equal(vm.missionTree[0].name, '海岸线侦察训练');
  assert.equal(vm.readiness.status, 'ready');
});

test('summarizes route distance and waypoint count', () => {
  const { library, taskPackage } = createSampleTaskPackage();
  const vm = createWorkbenchViewModel({
    library,
    taskPackage,
    activeLibrary: 'maps',
    selectedId: 'route_recon',
    mode: 'Route'
  });
  assert.equal(vm.routeSummaries[0].waypointCount, 3);
  assert.equal(vm.routeSummaries[0].distanceKm > 0, true);
});
