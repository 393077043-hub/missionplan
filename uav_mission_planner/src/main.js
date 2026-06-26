import { buildPlanningExport } from './domain/exporter.js';
import { addWaypoint, updateWaypoint } from './domain/mission.js';
import { createSampleTaskPackage } from './domain/samples.js';
import { canvasToLatLon, createMapViewport, hitTestWaypoints } from './map/mapState.js';
import { drawMap } from './map/mapCanvas.js';
import { downloadTextFile, parseJsonText, readFileAsText, serializeJsonFile } from './storage/files.js';
import { renderMissionPanel, renderResourcePanel } from './ui/panels.js';
import { createWorkbenchViewModel } from './ui/viewModel.js';

export const appName = 'UAV Mission Planner';

export function createInitialAppState() {
  const sample = createSampleTaskPackage();
  return {
    library: sample.library,
    taskPackage: sample.taskPackage,
    activeLibrary: 'maps',
    mode: 'Select',
    selectedId: null,
    viewport: createMapViewport({ center: { lat: 24.8, lon: 122.1 }, zoom: 10, width: 960, height: 640 }),
    dirty: false
  };
}

export function renderShell() {
  return `
    <header class="topbar">
      <strong>${appName}</strong>
      <nav class="actions">
        <button type="button" id="newTask">新建任务</button>
        <label class="file-button">
          打开任务包
          <input id="openTaskFile" type="file" accept="application/json,.json">
        </label>
        <button type="button" id="saveTask">保存任务包</button>
        <button type="button" id="exportTask">导出 JSON</button>
      </nav>
      <span id="status" class="status"></span>
    </header>
    <main class="workbench">
      <aside id="resources" class="panel" aria-label="资源库"></aside>
      <section class="map-panel">
        <div class="toolbar">
          <button type="button" data-mode="Select">选择</button>
          <button type="button" data-mode="Target">目标点</button>
          <button type="button" data-mode="Route">航路</button>
          <button type="button" data-mode="Measure">测距</button>
          <button type="button" data-mode="Inspect">检查</button>
        </div>
        <canvas id="map" width="960" height="640"></canvas>
      </section>
      <aside id="missions" class="panel" aria-label="任务管理"></aside>
    </main>
  `;
}

if (typeof document !== 'undefined') {
  let state = createInitialAppState();
  const root = document.querySelector('#app');
  if (root) {
    root.innerHTML = renderShell();

    function render() {
      const vm = createWorkbenchViewModel(state);
      document.querySelector('#status').textContent = vm.appStatus;
      renderResourcePanel(document.querySelector('#resources'), vm, {
        onLibraryChange(activeLibrary) {
          state = { ...state, activeLibrary };
          render();
        },
        onSelect(selectedId) {
          state = { ...state, selectedId };
          render();
        }
      });
      renderMissionPanel(document.querySelector('#missions'), vm, {
        onSelect(selectedId) {
          state = { ...state, selectedId };
          render();
        },
        onAddRoutePoint() {
          state = {
            ...state,
            taskPackage: addWaypoint(state.taskPackage, 'route_recon', {
              id: `wp_${String(Date.now()).slice(-5)}`,
              lat: 24.5,
              lon: 122.0,
              altitudeM: 1200,
              speedMps: 35,
              action: 'survey'
            }),
            dirty: true
          };
          render();
        }
      });
      drawMap(document.querySelector('#map'), state, state.viewport);
    }

    document.querySelectorAll('[data-mode]').forEach((button) => {
      button.addEventListener('click', () => {
        state = { ...state, mode: button.dataset.mode };
        render();
      });
    });

    render();

    document.querySelector('#newTask').addEventListener('click', () => {
      state = createInitialAppState();
      render();
    });

    document.querySelector('#saveTask').addEventListener('click', () => {
      downloadTextFile(
        `${state.taskPackage.metadata.name}.task-package.json`,
        serializeJsonFile(state.taskPackage)
      );
      state = { ...state, dirty: false };
      render();
    });

    document.querySelector('#exportTask').addEventListener('click', () => {
      const bundle = buildPlanningExport(state.taskPackage);
      if (bundle.report.status === 'blocked') {
        window.alert('存在阻塞错误，无法导出规划 JSON。请查看右侧校验列表。');
        return;
      }
      downloadTextFile(bundle.fileName, bundle.text);
    });

    document.querySelector('#openTaskFile').addEventListener('change', async (event) => {
      const file = event.target.files[0];
      if (!file) return;
      const text = await readFileAsText(file);
      state = {
        ...state,
        taskPackage: parseJsonText(text),
        selectedId: null,
        dirty: false
      };
      render();
    });

    const canvas = document.querySelector('#map');
    canvas.addEventListener('click', (event) => {
      const rect = canvas.getBoundingClientRect();
      const point = {
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height)
      };
      const hit = hitTestWaypoints(state.taskPackage, state.viewport, point, 8);
      if (hit) {
        state = { ...state, selectedId: hit.waypointId };
        render();
        return;
      }
      if (state.mode === 'Route') {
        const position = canvasToLatLon(point, state.viewport);
        state = {
          ...state,
          selectedId: null,
          dirty: true,
          taskPackage: addWaypoint(state.taskPackage, 'route_recon', {
            id: `wp_${String(Date.now()).slice(-5)}`,
            lat: Number(position.lat.toFixed(6)),
            lon: Number(position.lon.toFixed(6)),
            altitudeM: 1200,
            speedMps: 35,
            action: 'survey'
          })
        };
        render();
      }
    });

    canvas.addEventListener('dblclick', (event) => {
      const rect = canvas.getBoundingClientRect();
      const point = {
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height)
      };
      const hit = hitTestWaypoints(state.taskPackage, state.viewport, point, 8);
      if (!hit) return;
      state = {
        ...state,
        dirty: true,
        taskPackage: updateWaypoint(state.taskPackage, hit.routeId, hit.waypointId, { altitudeM: 1500 })
      };
      render();
    });
  }
}
