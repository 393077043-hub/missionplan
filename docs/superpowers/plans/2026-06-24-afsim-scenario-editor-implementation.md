# AFSIM 轻量化想定编辑器 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个无外部依赖的浏览器原型，支持地图优先的海空联合想定编辑、Scenario JSON 保存/打开、字段级校验，以及 AFSIM 脚本导出。

**Architecture:** 新建 `D:\prj\afsim_scenario_editor`，采用原生 HTML/CSS/ES modules。核心模型、模板、校验器、导出器与 UI 分离，Scenario JSON 是唯一导出事实来源；二维地图首版用 Canvas 经纬度投影和本地示意图层实现，不依赖在线地图服务。

**Tech Stack:** HTML, CSS, JavaScript ES modules, Canvas 2D, Node.js built-in test runner (`node --test`)。

---

## 执行前说明

当前 `D:\prj` 不是 git 仓库。每个任务仍保留 commit 步骤；只有在执行环境已初始化 git 仓库或迁移到 git 工作区后才运行这些 commit 命令。

运行命令时优先使用 Codex 内置 Node：

```powershell
$env:PATH = "C:\Users\meili\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;$env:PATH"
```

## 文件结构

- Create: `D:\prj\afsim_scenario_editor\package.json`  
  Node 测试脚本和本地静态服务脚本。
- Create: `D:\prj\afsim_scenario_editor\index.html`  
  原型入口页面，加载 `src/main.js`。
- Create: `D:\prj\afsim_scenario_editor\src\styles.css`  
  地图优先三栏布局、工具栏、面板和校验状态样式。
- Create: `D:\prj\afsim_scenario_editor\src\main.js`  
  浏览器入口，组装状态、UI、地图、导入导出动作。
- Create: `D:\prj\afsim_scenario_editor\src\scenario\model.js`  
  Scenario JSON 创建、更新和命令式变更函数。
- Create: `D:\prj\afsim_scenario_editor\src\scenario\templates.js`  
  首版平台、组件、行为预设模板定义。
- Create: `D:\prj\afsim_scenario_editor\src\scenario\validator.js`  
  阻塞错误和警告校验，输出字段可回链 issue。
- Create: `D:\prj\afsim_scenario_editor\src\afsim\renderer.js`  
  从已校验 Scenario JSON 渲染 AFSIM 文本脚本。
- Create: `D:\prj\afsim_scenario_editor\src\afsim\exportBundle.js`  
  生成脚本、校验报告和推荐文件名。
- Create: `D:\prj\afsim_scenario_editor\src\ui\viewModel.js`  
  将 Scenario JSON 转成左侧库、右侧检查器、状态栏数据。
- Create: `D:\prj\afsim_scenario_editor\src\ui\geo.js`  
  经纬度与 Canvas 坐标互转、航路几何辅助函数。
- Create: `D:\prj\afsim_scenario_editor\src\ui\mapCanvas.js`  
  Canvas 地图绘制和鼠标交互。
- Create: `D:\prj\afsim_scenario_editor\src\ui\panels.js`  
  左侧模型库、右侧属性面板、校验列表渲染。
- Create: `D:\prj\afsim_scenario_editor\src\samples\sampleScenarios.js`  
  三个内置样例想定。
- Create: `D:\prj\afsim_scenario_editor\tests\*.test.js`  
  使用 Node 内置测试覆盖模型、模板、校验、导出和几何辅助函数。

---

### Task 1: 项目骨架与测试入口

**Files:**
- Create: `D:\prj\afsim_scenario_editor\package.json`
- Create: `D:\prj\afsim_scenario_editor\index.html`
- Create: `D:\prj\afsim_scenario_editor\src\styles.css`
- Create: `D:\prj\afsim_scenario_editor\src\main.js`
- Create: `D:\prj\afsim_scenario_editor\tests\smoke.test.js`

- [ ] **Step 1: 写第一个失败测试**

Create `D:\prj\afsim_scenario_editor\tests\smoke.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { appName } from '../src/main.js';

test('exposes the application name', () => {
  assert.equal(appName, 'AFSIM Lightweight Scenario Editor');
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\smoke.test.js
```

Expected: FAIL，错误包含 `Cannot find module` 或 `does not provide an export named 'appName'`。

- [ ] **Step 3: 写最小实现**

Create `D:\prj\afsim_scenario_editor\package.json`:

```json
{
  "name": "afsim-scenario-editor",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test tests/*.test.js",
    "serve": "python -m http.server 5173"
  }
}
```

Create `D:\prj\afsim_scenario_editor\src\main.js`:

```js
export const appName = 'AFSIM Lightweight Scenario Editor';

if (typeof document !== 'undefined') {
  const root = document.querySelector('#app');
  root.innerHTML = `
    <header class="topbar">
      <strong>${appName}</strong>
      <span class="status status-warning">Prototype booted</span>
    </header>
    <main class="workspace">
      <aside class="panel">装备模型库</aside>
      <section class="map-shell"><canvas id="map" width="900" height="620"></canvas></section>
      <aside class="panel">选中装备信息</aside>
    </main>
  `;
}
```

Create `D:\prj\afsim_scenario_editor\index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>AFSIM Lightweight Scenario Editor</title>
    <link rel="stylesheet" href="./src/styles.css">
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./src/main.js"></script>
  </body>
</html>
```

Create `D:\prj\afsim_scenario_editor\src\styles.css`:

```css
:root {
  color: #172033;
  background: #eef2f7;
  font-family: "Microsoft YaHei", "Segoe UI", Arial, sans-serif;
}

body {
  margin: 0;
}

.topbar {
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px;
  background: #ffffff;
  border-bottom: 1px solid #cbd5e1;
}

.workspace {
  height: calc(100vh - 49px);
  display: grid;
  grid-template-columns: 240px 1fr 320px;
  gap: 10px;
  padding: 10px;
  box-sizing: border-box;
}

.panel,
.map-shell {
  min-width: 0;
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

.panel {
  padding: 12px;
  overflow: auto;
}

.map-shell {
  position: relative;
  overflow: hidden;
}

#map {
  width: 100%;
  height: 100%;
  display: block;
  background: #dbeafe;
}

.status {
  padding: 4px 8px;
  border-radius: 999px;
  font-size: 12px;
}

.status-warning {
  color: #9a3412;
  background: #ffedd5;
}
```

- [ ] **Step 4: 运行测试并确认通过**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
npm test
```

Expected: PASS，输出包含 `# pass 1`。

- [ ] **Step 5: 手工打开页面**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
python -m http.server 5173
```

Open: `http://localhost:5173`  
Expected: 页面显示顶部栏、左侧装备模型库、中间 Canvas、右侧选中装备信息。

- [ ] **Step 6: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor
git commit -m "chore: scaffold afsim scenario editor prototype"
```

---

### Task 2: Scenario JSON 模型与样例

**Files:**
- Create: `D:\prj\afsim_scenario_editor\src\scenario\model.js`
- Create: `D:\prj\afsim_scenario_editor\src\samples\sampleScenarios.js`
- Create: `D:\prj\afsim_scenario_editor\tests\model.test.js`

- [ ] **Step 1: 写模型失败测试**

Create `D:\prj\afsim_scenario_editor\tests\model.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createScenario,
  addPlatform,
  addWaypoint,
  addComponent,
  setBehaviorPreset
} from '../src/scenario/model.js';

test('creates a sea-air scenario with two sides', () => {
  const scenario = createScenario('demo');
  assert.equal(scenario.metadata.name, 'demo');
  assert.deepEqual(scenario.sides.map((side) => side.id), ['blue', 'red']);
});

test('adds a platform with position and generated id', () => {
  const scenario = createScenario('demo');
  const next = addPlatform(scenario, {
    template: 'air_uav_isr',
    side: 'blue',
    position: { lat: 24.8, lon: 122.1, altitudeM: 6000 }
  });
  assert.equal(next.platforms.length, 1);
  assert.equal(next.platforms[0].id, 'AIR_UAV_ISR_001');
  assert.equal(next.platforms[0].kinematics.speedMps, 120);
});

test('edits route, components, and behavior without mutating input', () => {
  const scenario = addPlatform(createScenario('demo'), {
    template: 'air_uav_isr',
    side: 'blue',
    position: { lat: 24.8, lon: 122.1, altitudeM: 6000 }
  });
  const routed = addWaypoint(scenario, 'AIR_UAV_ISR_001', {
    lat: 24.9,
    lon: 122.3,
    altitudeM: 6200,
    speedMps: 125
  });
  const withComponent = addComponent(routed, 'AIR_UAV_ISR_001', { template: 'radar_search' });
  const withBehavior = setBehaviorPreset(withComponent, 'AIR_UAV_ISR_001', 'isr_patrol', { loop: true });

  assert.equal(scenario.platforms[0].route.waypoints.length, 0);
  assert.equal(withBehavior.platforms[0].route.waypoints.length, 1);
  assert.deepEqual(withBehavior.platforms[0].components, [{ template: 'radar_search' }]);
  assert.equal(withBehavior.platforms[0].behavior.preset, 'isr_patrol');
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\model.test.js
```

Expected: FAIL，错误包含 `Cannot find module '../src/scenario/model.js'`。

- [ ] **Step 3: 实现模型函数**

Create `D:\prj\afsim_scenario_editor\src\scenario\model.js`:

```js
const DEFAULT_KINEMATICS = {
  air_uav_isr: { speedMps: 120, headingDeg: 90 },
  air_fighter: { speedMps: 240, headingDeg: 90 },
  surface_ship: { speedMps: 12, headingDeg: 90 },
  ground_radar: { speedMps: 0, headingDeg: 0 }
};

export function createScenario(name = 'untitled_scenario') {
  return {
    metadata: { name, coordinateSystem: 'WGS84' },
    sides: [{ id: 'blue' }, { id: 'red' }],
    platforms: []
  };
}

export function addPlatform(scenario, platformInput) {
  const id = platformInput.id ?? nextPlatformId(scenario, platformInput.template);
  const platform = {
    id,
    template: platformInput.template,
    side: platformInput.side,
    position: { ...platformInput.position },
    kinematics: { ...DEFAULT_KINEMATICS[platformInput.template], ...platformInput.kinematics },
    route: { mode: 'one_way', waypoints: [] },
    components: [],
    behavior: { preset: 'hold_position', parameters: {} }
  };
  return { ...scenario, platforms: [...scenario.platforms, platform] };
}

export function addWaypoint(scenario, platformId, waypoint) {
  return updatePlatform(scenario, platformId, (platform) => ({
    ...platform,
    route: {
      ...platform.route,
      waypoints: [...platform.route.waypoints, { ...waypoint }]
    }
  }));
}

export function addComponent(scenario, platformId, component) {
  return updatePlatform(scenario, platformId, (platform) => ({
    ...platform,
    components: [...platform.components, { ...component }]
  }));
}

export function setBehaviorPreset(scenario, platformId, preset, parameters = {}) {
  return updatePlatform(scenario, platformId, (platform) => ({
    ...platform,
    behavior: { preset, parameters: { ...parameters } }
  }));
}

export function updatePlatformPosition(scenario, platformId, position) {
  return updatePlatform(scenario, platformId, (platform) => ({
    ...platform,
    position: { ...position }
  }));
}

function updatePlatform(scenario, platformId, updater) {
  return {
    ...scenario,
    platforms: scenario.platforms.map((platform) =>
      platform.id === platformId ? updater(platform) : platform
    )
  };
}

function nextPlatformId(scenario, template) {
  const prefix = template.toUpperCase();
  const count = scenario.platforms.filter((platform) => platform.template === template).length + 1;
  return `${prefix}_${String(count).padStart(3, '0')}`;
}
```

- [ ] **Step 4: 添加三个内置样例**

Create `D:\prj\afsim_scenario_editor\src\samples\sampleScenarios.js`:

```js
import {
  createScenario,
  addPlatform,
  addWaypoint,
  addComponent,
  setBehaviorPreset
} from '../scenario/model.js';

export function createIsrPatrolSample() {
  let scenario = createScenario('isr_patrol_sample');
  scenario = addPlatform(scenario, {
    template: 'air_uav_isr',
    side: 'blue',
    position: { lat: 24.8, lon: 122.1, altitudeM: 6000 }
  });
  scenario = addWaypoint(scenario, 'AIR_UAV_ISR_001', {
    lat: 24.9,
    lon: 122.3,
    altitudeM: 6000,
    speedMps: 120
  });
  scenario = addComponent(scenario, 'AIR_UAV_ISR_001', { template: 'radar_search' });
  return setBehaviorPreset(scenario, 'AIR_UAV_ISR_001', 'isr_patrol', { loop: true });
}

export function createShipDefenseSample() {
  let scenario = createScenario('ship_area_defense_sample');
  scenario = addPlatform(scenario, {
    template: 'surface_ship',
    side: 'blue',
    position: { lat: 25.1, lon: 122.4, altitudeM: 0 }
  });
  scenario = addComponent(scenario, 'SURFACE_SHIP_001', { template: 'radar_search' });
  scenario = addComponent(scenario, 'SURFACE_SHIP_001', { template: 'missile' });
  return setBehaviorPreset(scenario, 'SURFACE_SHIP_001', 'area_defense', { radiusKm: 80 });
}

export function createGroundRadarInterceptSample() {
  let scenario = createScenario('ground_radar_intercept_sample');
  scenario = addPlatform(scenario, {
    template: 'ground_radar',
    side: 'blue',
    position: { lat: 24.6, lon: 121.9, altitudeM: 50 }
  });
  scenario = addComponent(scenario, 'GROUND_RADAR_001', { template: 'radar_search' });
  scenario = addPlatform(scenario, {
    template: 'air_fighter',
    side: 'blue',
    position: { lat: 24.2, lon: 121.7, altitudeM: 8000 }
  });
  scenario = addWaypoint(scenario, 'AIR_FIGHTER_001', {
    lat: 24.7,
    lon: 122.0,
    altitudeM: 8000,
    speedMps: 240
  });
  return setBehaviorPreset(scenario, 'AIR_FIGHTER_001', 'intercept', { targetSide: 'red' });
}
```

- [ ] **Step 5: 运行模型测试**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\model.test.js
```

Expected: PASS，输出包含 `# pass 3`。

- [ ] **Step 6: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor/src/scenario/model.js afsim_scenario_editor/src/samples/sampleScenarios.js afsim_scenario_editor/tests/model.test.js
git commit -m "feat: add scenario json model"
```

---

### Task 3: 模板定义与校验器

**Files:**
- Create: `D:\prj\afsim_scenario_editor\src\scenario\templates.js`
- Create: `D:\prj\afsim_scenario_editor\src\scenario\validator.js`
- Create: `D:\prj\afsim_scenario_editor\tests\validator.test.js`

- [ ] **Step 1: 写校验失败测试**

Create `D:\prj\afsim_scenario_editor\tests\validator.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createScenario, addPlatform, addComponent, setBehaviorPreset } from '../src/scenario/model.js';
import { validateScenario } from '../src/scenario/validator.js';

test('validates a compatible UAV with search radar', () => {
  let scenario = createScenario('valid');
  scenario = addPlatform(scenario, {
    template: 'air_uav_isr',
    side: 'blue',
    position: { lat: 24.8, lon: 122.1, altitudeM: 6000 }
  });
  scenario = addComponent(scenario, 'AIR_UAV_ISR_001', { template: 'radar_search' });
  scenario = setBehaviorPreset(scenario, 'AIR_UAV_ISR_001', 'isr_patrol', { loop: true });
  const report = validateScenario(scenario);
  assert.equal(report.status, 'ready');
  assert.deepEqual(report.issues, []);
});

test('blocks export when a platform references a missing side', () => {
  let scenario = createScenario('bad_side');
  scenario = addPlatform(scenario, {
    template: 'air_fighter',
    side: 'green',
    position: { lat: 24.8, lon: 122.1, altitudeM: 7000 }
  });
  const report = validateScenario(scenario);
  assert.equal(report.status, 'blocked');
  assert.equal(report.issues[0].fieldPath, 'platforms[0].side');
});

test('blocks incompatible component and warns about default behavior', () => {
  let scenario = createScenario('bad_component');
  scenario = addPlatform(scenario, {
    template: 'ground_radar',
    side: 'blue',
    position: { lat: 24.8, lon: 122.1, altitudeM: 50 }
  });
  scenario = addComponent(scenario, 'GROUND_RADAR_001', { template: 'missile' });
  const report = validateScenario(scenario);
  assert.equal(report.status, 'blocked');
  assert.equal(report.issues.some((issue) => issue.severity === 'error'), true);
  assert.equal(report.issues.some((issue) => issue.severity === 'warning'), true);
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\validator.test.js
```

Expected: FAIL，错误包含 `Cannot find module '../src/scenario/validator.js'`。

- [ ] **Step 3: 实现模板定义**

Create `D:\prj\afsim_scenario_editor\src\scenario\templates.js`:

```js
export const platformTemplates = {
  air_fighter: {
    label: '战斗机',
    domain: 'air',
    movable: true,
    compatibleComponents: ['radar_search', 'missile', 'gun'],
    compatibleBehaviors: ['hold_position', 'intercept', 'attack_route']
  },
  air_uav_isr: {
    label: 'ISR 无人机',
    domain: 'air',
    movable: true,
    compatibleComponents: ['radar_search', 'eo_ir'],
    compatibleBehaviors: ['hold_position', 'isr_patrol']
  },
  surface_ship: {
    label: '水面舰艇',
    domain: 'sea',
    movable: true,
    compatibleComponents: ['radar_search', 'missile', 'gun'],
    compatibleBehaviors: ['hold_position', 'area_defense', 'attack_route']
  },
  ground_radar: {
    label: '地面雷达',
    domain: 'ground',
    movable: false,
    compatibleComponents: ['radar_search'],
    compatibleBehaviors: ['hold_position', 'area_defense']
  }
};

export const componentTemplates = {
  radar_search: { label: '搜索雷达', kind: 'sensor', defaultRangeKm: 180 },
  eo_ir: { label: 'EO/IR', kind: 'sensor', defaultRangeKm: 45 },
  missile: { label: '导弹', kind: 'weapon', defaultRangeKm: 90 },
  gun: { label: '火炮', kind: 'weapon', defaultRangeKm: 8 }
};

export const behaviorPresets = {
  hold_position: { label: '保持位置' },
  isr_patrol: { label: 'ISR 巡逻' },
  intercept: { label: '拦截' },
  area_defense: { label: '区域防御' },
  attack_route: { label: '攻击航路' }
};
```

- [ ] **Step 4: 实现校验器**

Create `D:\prj\afsim_scenario_editor\src\scenario\validator.js`:

```js
import { behaviorPresets, componentTemplates, platformTemplates } from './templates.js';

export function validateScenario(scenario) {
  const issues = [];
  const sideIds = new Set(scenario.sides.map((side) => side.id));

  scenario.platforms.forEach((platform, platformIndex) => {
    const template = platformTemplates[platform.template];
    const basePath = `platforms[${platformIndex}]`;

    if (!template) {
      issues.push(error(platform.id, `${basePath}.template`, `未知平台模板: ${platform.template}`));
      return;
    }

    if (!sideIds.has(platform.side)) {
      issues.push(error(platform.id, `${basePath}.side`, `阵营不存在: ${platform.side}`));
    }

    validatePosition(platform, basePath, issues);
    validateRoute(platform, template, basePath, issues);
    validateComponents(platform, template, basePath, issues);
    validateBehavior(platform, template, basePath, issues);
  });

  return {
    status: issues.some((issue) => issue.severity === 'error')
      ? 'blocked'
      : issues.some((issue) => issue.severity === 'warning')
        ? 'warnings'
        : 'ready',
    issues
  };
}

function validatePosition(platform, basePath, issues) {
  const position = platform.position;
  if (!position || !Number.isFinite(position.lat) || !Number.isFinite(position.lon)) {
    issues.push(error(platform.id, `${basePath}.position`, '平台缺少有效经纬度'));
    return;
  }
  if (position.lat < -90 || position.lat > 90 || position.lon < -180 || position.lon > 180) {
    issues.push(error(platform.id, `${basePath}.position`, '平台经纬度超出 WGS84 范围'));
  }
}

function validateRoute(platform, template, basePath, issues) {
  if (!template.movable && platform.route.waypoints.length > 0) {
    issues.push(error(platform.id, `${basePath}.route`, '固定平台不能包含航路点'));
  }
  platform.route.waypoints.forEach((waypoint, waypointIndex) => {
    const fieldPath = `${basePath}.route.waypoints[${waypointIndex}]`;
    if (!Number.isFinite(waypoint.lat) || !Number.isFinite(waypoint.lon)) {
      issues.push(error(platform.id, fieldPath, '航路点缺少有效经纬度'));
    }
    if (template.domain === 'air' && waypoint.altitudeM < 100) {
      issues.push(warning(platform.id, `${fieldPath}.altitudeM`, '空中平台航路点高度低于推荐值'));
    }
  });
}

function validateComponents(platform, template, basePath, issues) {
  platform.components.forEach((component, componentIndex) => {
    const fieldPath = `${basePath}.components[${componentIndex}].template`;
    if (!componentTemplates[component.template]) {
      issues.push(error(platform.id, fieldPath, `未知组件模板: ${component.template}`));
      return;
    }
    if (!template.compatibleComponents.includes(component.template)) {
      issues.push(error(platform.id, fieldPath, `${component.template} 与 ${platform.template} 不兼容`));
    }
  });
}

function validateBehavior(platform, template, basePath, issues) {
  if (!behaviorPresets[platform.behavior.preset]) {
    issues.push(error(platform.id, `${basePath}.behavior.preset`, `未知行为预设: ${platform.behavior.preset}`));
    return;
  }
  if (!template.compatibleBehaviors.includes(platform.behavior.preset)) {
    issues.push(error(platform.id, `${basePath}.behavior.preset`, `${platform.behavior.preset} 与 ${platform.template} 不兼容`));
  }
  if (platform.behavior.preset === 'hold_position') {
    issues.push(warning(platform.id, `${basePath}.behavior.preset`, '使用默认保持位置行为'));
  }
}

function error(entityId, fieldPath, message) {
  return { severity: 'error', entityId, fieldPath, message };
}

function warning(entityId, fieldPath, message) {
  return { severity: 'warning', entityId, fieldPath, message };
}
```

- [ ] **Step 5: 运行校验器测试**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\validator.test.js
```

Expected: PASS，输出包含 `# pass 3`。

- [ ] **Step 6: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor/src/scenario/templates.js afsim_scenario_editor/src/scenario/validator.js afsim_scenario_editor/tests/validator.test.js
git commit -m "feat: validate scenario templates"
```

---

### Task 4: AFSIM 脚本渲染与导出包

**Files:**
- Create: `D:\prj\afsim_scenario_editor\src\afsim\renderer.js`
- Create: `D:\prj\afsim_scenario_editor\src\afsim\exportBundle.js`
- Create: `D:\prj\afsim_scenario_editor\tests\renderer.test.js`

- [ ] **Step 1: 写渲染器失败测试**

Create `D:\prj\afsim_scenario_editor\tests\renderer.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createIsrPatrolSample } from '../src/samples/sampleScenarios.js';
import { renderAfsimScript } from '../src/afsim/renderer.js';
import { buildExportBundle } from '../src/afsim/exportBundle.js';

test('renders a deterministic AFSIM script for the ISR sample', () => {
  const scenario = createIsrPatrolSample();
  const script = renderAfsimScript(scenario);
  assert.match(script, /scenario sea_air_demo_replacement isr_patrol_sample/);
  assert.match(script, /platform AIR_UAV_ISR_001 air_uav_isr/);
  assert.match(script, /component radar_search/);
  assert.match(script, /behavior isr_patrol/);
});

test('builds export bundle with script and validation report', () => {
  const scenario = createIsrPatrolSample();
  const bundle = buildExportBundle(scenario);
  assert.equal(bundle.scriptFileName, 'isr_patrol_sample.afsim');
  assert.equal(bundle.report.status, 'ready');
  assert.match(bundle.scriptText, /end_scenario/);
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\renderer.test.js
```

Expected: FAIL，错误包含 `Cannot find module '../src/afsim/renderer.js'`。

- [ ] **Step 3: 实现脚本渲染器**

Create `D:\prj\afsim_scenario_editor\src\afsim\renderer.js`:

```js
export function renderAfsimScript(scenario) {
  const lines = [
    `scenario sea_air_demo_replacement ${scenario.metadata.name}`,
    `coordinate_system ${scenario.metadata.coordinateSystem}`,
    ''
  ];

  scenario.sides.forEach((side) => {
    lines.push(`side ${side.id}`);
    lines.push('end_side');
    lines.push('');
  });

  scenario.platforms.forEach((platform) => {
    lines.push(`platform ${platform.id} ${platform.template}`);
    lines.push(`  side ${platform.side}`);
    lines.push(`  position ${formatNumber(platform.position.lat)} ${formatNumber(platform.position.lon)} ${formatNumber(platform.position.altitudeM)}`);
    lines.push(`  kinematics ${formatNumber(platform.kinematics.speedMps)} ${formatNumber(platform.kinematics.headingDeg)}`);

    platform.components.forEach((component) => {
      lines.push(`  component ${component.template}`);
      lines.push('  end_component');
    });

    if (platform.route.waypoints.length > 0) {
      lines.push(`  route ${platform.route.mode}`);
      platform.route.waypoints.forEach((waypoint) => {
        lines.push(`    waypoint ${formatNumber(waypoint.lat)} ${formatNumber(waypoint.lon)} ${formatNumber(waypoint.altitudeM)} ${formatNumber(waypoint.speedMps)}`);
      });
      lines.push('  end_route');
    }

    lines.push(`  behavior ${platform.behavior.preset}`);
    Object.entries(platform.behavior.parameters).forEach(([key, value]) => {
      lines.push(`    param ${key} ${value}`);
    });
    lines.push('  end_behavior');
    lines.push('end_platform');
    lines.push('');
  });

  lines.push('end_scenario');
  return `${lines.join('\n')}\n`;
}

function formatNumber(value) {
  return Number(value).toFixed(6).replace(/\.?0+$/, '');
}
```

- [ ] **Step 4: 实现导出包**

Create `D:\prj\afsim_scenario_editor\src\afsim\exportBundle.js`:

```js
import { validateScenario } from '../scenario/validator.js';
import { renderAfsimScript } from './renderer.js';

export function buildExportBundle(scenario) {
  const report = validateScenario(scenario);
  return {
    scriptFileName: `${scenario.metadata.name}.afsim`,
    reportFileName: `${scenario.metadata.name}.validation.json`,
    scriptText: report.status === 'blocked' ? '' : renderAfsimScript(scenario),
    report
  };
}
```

- [ ] **Step 5: 运行渲染器测试**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\renderer.test.js
```

Expected: PASS，输出包含 `# pass 2`。

- [ ] **Step 6: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor/src/afsim afsim_scenario_editor/tests/renderer.test.js
git commit -m "feat: render afsim export bundle"
```

---

### Task 5: UI 视图模型与面板渲染

**Files:**
- Create: `D:\prj\afsim_scenario_editor\src\ui\viewModel.js`
- Create: `D:\prj\afsim_scenario_editor\src\ui\panels.js`
- Modify: `D:\prj\afsim_scenario_editor\src\main.js`
- Modify: `D:\prj\afsim_scenario_editor\src\styles.css`
- Create: `D:\prj\afsim_scenario_editor\tests\viewModel.test.js`

- [ ] **Step 1: 写视图模型失败测试**

Create `D:\prj\afsim_scenario_editor\tests\viewModel.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createIsrPatrolSample } from '../src/samples/sampleScenarios.js';
import { createEditorViewModel } from '../src/ui/viewModel.js';

test('creates library, selected platform, and readiness data', () => {
  const scenario = createIsrPatrolSample();
  const viewModel = createEditorViewModel(scenario, 'AIR_UAV_ISR_001');
  assert.equal(viewModel.library.platforms.length, 4);
  assert.equal(viewModel.selectedPlatform.id, 'AIR_UAV_ISR_001');
  assert.equal(viewModel.readiness.status, 'ready');
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\viewModel.test.js
```

Expected: FAIL，错误包含 `Cannot find module '../src/ui/viewModel.js'`。

- [ ] **Step 3: 实现视图模型**

Create `D:\prj\afsim_scenario_editor\src\ui\viewModel.js`:

```js
import { componentTemplates, platformTemplates } from '../scenario/templates.js';
import { validateScenario } from '../scenario/validator.js';

export function createEditorViewModel(scenario, selectedPlatformId) {
  return {
    library: {
      platforms: Object.entries(platformTemplates).map(([id, template]) => ({ id, ...template })),
      components: Object.entries(componentTemplates).map(([id, template]) => ({ id, ...template }))
    },
    selectedPlatform: scenario.platforms.find((platform) => platform.id === selectedPlatformId) ?? scenario.platforms[0] ?? null,
    platforms: scenario.platforms,
    readiness: validateScenario(scenario)
  };
}
```

- [ ] **Step 4: 实现面板渲染**

Create `D:\prj\afsim_scenario_editor\src\ui\panels.js`:

```js
export function renderLibrary(container, viewModel, onDeployTemplate) {
  container.innerHTML = `
    <h2>装备模型库</h2>
    <div class="library-list">
      ${viewModel.library.platforms.map((platform) => `
        <button class="library-item" data-template="${platform.id}">
          <strong>${platform.label}</strong>
          <span>${platform.domain}</span>
        </button>
      `).join('')}
    </div>
  `;
  container.querySelectorAll('[data-template]').forEach((button) => {
    button.addEventListener('click', () => onDeployTemplate(button.dataset.template));
  });
}

export function renderInspector(container, viewModel) {
  const platform = viewModel.selectedPlatform;
  if (!platform) {
    container.innerHTML = '<h2>选中装备信息</h2><p class="muted">请选择或部署一个平台。</p>';
    return;
  }
  container.innerHTML = `
    <h2>${platform.id}</h2>
    <section class="inspector-section">
      <h3>身份与位置</h3>
      <dl>
        <dt>模板</dt><dd>${platform.template}</dd>
        <dt>阵营</dt><dd>${platform.side}</dd>
        <dt>位置</dt><dd>${platform.position.lat}, ${platform.position.lon}, ${platform.position.altitudeM}m</dd>
      </dl>
    </section>
    <section class="inspector-section">
      <h3>组件</h3>
      <ul>${platform.components.map((component) => `<li>${component.template}</li>`).join('')}</ul>
    </section>
    <section class="inspector-section">
      <h3>行为</h3>
      <p>${platform.behavior.preset}</p>
    </section>
  `;
}

export function renderReadiness(container, readiness) {
  container.textContent = readiness.status;
  container.className = `status status-${readiness.status}`;
}
```

- [ ] **Step 5: 接入 main.js**

Modify `D:\prj\afsim_scenario_editor\src\main.js`:

```js
import { addPlatform } from './scenario/model.js';
import { createIsrPatrolSample } from './samples/sampleScenarios.js';
import { createEditorViewModel } from './ui/viewModel.js';
import { renderInspector, renderLibrary, renderReadiness } from './ui/panels.js';

export const appName = 'AFSIM Lightweight Scenario Editor';

if (typeof document !== 'undefined') {
  let scenario = createIsrPatrolSample();
  let selectedPlatformId = 'AIR_UAV_ISR_001';
  let pendingTemplate = null;

  const root = document.querySelector('#app');
  root.innerHTML = `
    <header class="topbar">
      <strong>${appName}</strong>
      <span id="readiness" class="status"></span>
    </header>
    <main class="workspace">
      <aside id="library" class="panel"></aside>
      <section class="map-shell">
        <canvas id="map" width="900" height="620"></canvas>
        <div id="mapHint" class="map-hint">点击左侧模板后，在地图上部署。</div>
      </section>
      <aside id="inspector" class="panel"></aside>
    </main>
  `;

  function render() {
    const viewModel = createEditorViewModel(scenario, selectedPlatformId);
    renderLibrary(document.querySelector('#library'), viewModel, (template) => {
      pendingTemplate = template;
      document.querySelector('#mapHint').textContent = `Deploy: ${template}`;
    });
    renderInspector(document.querySelector('#inspector'), viewModel);
    renderReadiness(document.querySelector('#readiness'), viewModel.readiness);
  }

  document.querySelector('#map').addEventListener('click', () => {
    if (!pendingTemplate) return;
    scenario = addPlatform(scenario, {
      template: pendingTemplate,
      side: 'blue',
      position: { lat: 24.7, lon: 122.0, altitudeM: pendingTemplate.startsWith('air_') ? 6000 : 0 }
    });
    selectedPlatformId = scenario.platforms.at(-1).id;
    pendingTemplate = null;
    render();
  });

  render();
}
```

- [ ] **Step 6: 补充样式**

Append to `D:\prj\afsim_scenario_editor\src\styles.css`:

```css
h2 {
  margin: 0 0 12px;
  font-size: 16px;
}

h3 {
  margin: 0 0 8px;
  font-size: 13px;
}

.library-list {
  display: grid;
  gap: 8px;
}

.library-item {
  text-align: left;
  display: grid;
  gap: 4px;
  padding: 10px;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  background: #eff6ff;
  cursor: pointer;
}

.library-item span,
.muted {
  color: #64748b;
  font-size: 12px;
}

.inspector-section {
  border-top: 1px solid #e2e8f0;
  padding-top: 12px;
  margin-top: 12px;
}

dl {
  display: grid;
  grid-template-columns: 64px 1fr;
  gap: 6px;
  font-size: 12px;
}

dt {
  color: #64748b;
}

dd {
  margin: 0;
}

.map-hint {
  position: absolute;
  left: 12px;
  top: 12px;
  padding: 6px 8px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  font-size: 12px;
}

.status-ready {
  color: #166534;
  background: #dcfce7;
}

.status-warnings {
  color: #9a3412;
  background: #ffedd5;
}

.status-blocked {
  color: #991b1b;
  background: #fee2e2;
}
```

- [ ] **Step 7: 运行视图模型测试和全量测试**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
npm test
```

Expected: PASS，输出包含 `# fail 0`。

- [ ] **Step 8: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor/src/ui afsim_scenario_editor/src/main.js afsim_scenario_editor/src/styles.css afsim_scenario_editor/tests/viewModel.test.js
git commit -m "feat: render editor panels"
```

---

### Task 6: Canvas 地图投影、绘制与部署点位

**Files:**
- Create: `D:\prj\afsim_scenario_editor\src\ui\geo.js`
- Create: `D:\prj\afsim_scenario_editor\src\ui\mapCanvas.js`
- Modify: `D:\prj\afsim_scenario_editor\src\main.js`
- Create: `D:\prj\afsim_scenario_editor\tests\geo.test.js`

- [ ] **Step 1: 写几何失败测试**

Create `D:\prj\afsim_scenario_editor\tests\geo.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createViewport, latLonToPoint, pointToLatLon } from '../src/ui/geo.js';

test('round trips lat/lon through canvas coordinates', () => {
  const viewport = createViewport({ width: 900, height: 620 });
  const original = { lat: 24.8, lon: 122.1 };
  const point = latLonToPoint(original, viewport);
  const restored = pointToLatLon(point, viewport);
  assert.equal(Number(restored.lat.toFixed(4)), 24.8);
  assert.equal(Number(restored.lon.toFixed(4)), 122.1);
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\geo.test.js
```

Expected: FAIL，错误包含 `Cannot find module '../src/ui/geo.js'`。

- [ ] **Step 3: 实现经纬度投影**

Create `D:\prj\afsim_scenario_editor\src\ui\geo.js`:

```js
export function createViewport({ width, height }) {
  return {
    width,
    height,
    bounds: {
      minLat: 23.8,
      maxLat: 25.8,
      minLon: 121.0,
      maxLon: 123.4
    }
  };
}

export function latLonToPoint(position, viewport) {
  const x = ((position.lon - viewport.bounds.minLon) / (viewport.bounds.maxLon - viewport.bounds.minLon)) * viewport.width;
  const y = ((viewport.bounds.maxLat - position.lat) / (viewport.bounds.maxLat - viewport.bounds.minLat)) * viewport.height;
  return { x, y };
}

export function pointToLatLon(point, viewport) {
  const lon = viewport.bounds.minLon + (point.x / viewport.width) * (viewport.bounds.maxLon - viewport.bounds.minLon);
  const lat = viewport.bounds.maxLat - (point.y / viewport.height) * (viewport.bounds.maxLat - viewport.bounds.minLat);
  return { lat, lon };
}
```

- [ ] **Step 4: 实现地图绘制**

Create `D:\prj\afsim_scenario_editor\src\ui\mapCanvas.js`:

```js
import { createViewport, latLonToPoint, pointToLatLon } from './geo.js';

export function drawScenarioMap(canvas, scenario, selectedPlatformId) {
  const ctx = canvas.getContext('2d');
  const viewport = createViewport({ width: canvas.width, height: canvas.height });
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid(ctx, canvas);
  scenario.platforms.forEach((platform) => drawRoute(ctx, viewport, platform));
  scenario.platforms.forEach((platform) => drawPlatform(ctx, viewport, platform, platform.id === selectedPlatformId));
}

export function canvasEventToLatLon(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const point = {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
  return pointToLatLon(point, createViewport({ width: canvas.width, height: canvas.height }));
}

function drawGrid(ctx, canvas) {
  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawRoute(ctx, viewport, platform) {
  if (platform.route.waypoints.length === 0) return;
  ctx.strokeStyle = platform.side === 'blue' ? '#2563eb' : '#dc2626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  const start = latLonToPoint(platform.position, viewport);
  ctx.moveTo(start.x, start.y);
  platform.route.waypoints.forEach((waypoint) => {
    const point = latLonToPoint(waypoint, viewport);
    ctx.lineTo(point.x, point.y);
  });
  ctx.stroke();
}

function drawPlatform(ctx, viewport, platform, selected) {
  const point = latLonToPoint(platform.position, viewport);
  ctx.fillStyle = platform.side === 'blue' ? '#2563eb' : '#dc2626';
  ctx.beginPath();
  ctx.arc(point.x, point.y, selected ? 10 : 7, 0, Math.PI * 2);
  ctx.fill();
  if (selected) {
    ctx.strokeStyle = 'rgba(37,99,235,0.35)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#0f172a';
  ctx.font = '12px sans-serif';
  ctx.fillText(platform.id, point.x + 12, point.y - 8);
}
```

- [ ] **Step 5: 接入地图部署真实点位**

Modify the map-related parts of `D:\prj\afsim_scenario_editor\src\main.js`:

```js
import { addPlatform } from './scenario/model.js';
import { createIsrPatrolSample } from './samples/sampleScenarios.js';
import { canvasEventToLatLon, drawScenarioMap } from './ui/mapCanvas.js';
import { createEditorViewModel } from './ui/viewModel.js';
import { renderInspector, renderLibrary, renderReadiness } from './ui/panels.js';

export const appName = 'AFSIM Lightweight Scenario Editor';

if (typeof document !== 'undefined') {
  let scenario = createIsrPatrolSample();
  let selectedPlatformId = 'AIR_UAV_ISR_001';
  let pendingTemplate = null;

  const root = document.querySelector('#app');
  root.innerHTML = `
    <header class="topbar">
      <strong>${appName}</strong>
      <span id="readiness" class="status"></span>
    </header>
    <main class="workspace">
      <aside id="library" class="panel"></aside>
      <section class="map-shell">
        <canvas id="map" width="900" height="620"></canvas>
        <div id="mapHint" class="map-hint">点击左侧模板后，在地图上部署。</div>
      </section>
      <aside id="inspector" class="panel"></aside>
    </main>
  `;

  const canvas = document.querySelector('#map');

  function render() {
    const viewModel = createEditorViewModel(scenario, selectedPlatformId);
    renderLibrary(document.querySelector('#library'), viewModel, (template) => {
      pendingTemplate = template;
      document.querySelector('#mapHint').textContent = `Deploy: ${template}`;
    });
    renderInspector(document.querySelector('#inspector'), viewModel);
    renderReadiness(document.querySelector('#readiness'), viewModel.readiness);
    drawScenarioMap(canvas, scenario, selectedPlatformId);
  }

  canvas.addEventListener('click', (event) => {
    if (!pendingTemplate) return;
    const latLon = canvasEventToLatLon(canvas, event);
    scenario = addPlatform(scenario, {
      template: pendingTemplate,
      side: 'blue',
      position: {
        lat: Number(latLon.lat.toFixed(6)),
        lon: Number(latLon.lon.toFixed(6)),
        altitudeM: pendingTemplate.startsWith('air_') ? 6000 : 0
      }
    });
    selectedPlatformId = scenario.platforms.at(-1).id;
    pendingTemplate = null;
    document.querySelector('#mapHint').textContent = '点击左侧模板后，在地图上部署。';
    render();
  });

  render();
}
```

- [ ] **Step 6: 运行测试和手工检查**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
npm test
```

Expected: PASS，输出包含 `# fail 0`。

Manual check: open `http://localhost:5173` and click a left library item, then click the map. Expected: new platform appears at the clicked map position and the right panel selects it.

- [ ] **Step 7: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor/src/ui/geo.js afsim_scenario_editor/src/ui/mapCanvas.js afsim_scenario_editor/src/main.js afsim_scenario_editor/tests/geo.test.js
git commit -m "feat: draw scenario map canvas"
```

---

### Task 7: 导出按钮、脚本预览与文件下载

**Files:**
- Modify: `D:\prj\afsim_scenario_editor\src\main.js`
- Modify: `D:\prj\afsim_scenario_editor\src\styles.css`
- Create: `D:\prj\afsim_scenario_editor\tests\exportBundle.test.js`

- [ ] **Step 1: 写阻塞导出测试**

Create `D:\prj\afsim_scenario_editor\tests\exportBundle.test.js`:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { createScenario, addPlatform, addComponent } from '../src/scenario/model.js';
import { buildExportBundle } from '../src/afsim/exportBundle.js';

test('blocked scenarios produce an empty script and error report', () => {
  let scenario = createScenario('blocked_export');
  scenario = addPlatform(scenario, {
    template: 'ground_radar',
    side: 'blue',
    position: { lat: 24.6, lon: 121.9, altitudeM: 50 }
  });
  scenario = addComponent(scenario, 'GROUND_RADAR_001', { template: 'missile' });
  const bundle = buildExportBundle(scenario);
  assert.equal(bundle.scriptText, '');
  assert.equal(bundle.report.status, 'blocked');
  assert.equal(bundle.report.issues.some((issue) => issue.severity === 'error'), true);
});
```

- [ ] **Step 2: 运行测试并确认通过或修复**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
node --test tests\exportBundle.test.js
```

Expected: PASS。如果失败，修正 `buildExportBundle`，保持 blocked 时 `scriptText` 为空。

- [ ] **Step 3: 给顶部栏加入导出和预览**

Modify the `root.innerHTML` topbar section in `D:\prj\afsim_scenario_editor\src\main.js`:

```js
root.innerHTML = `
  <header class="topbar">
    <strong>${appName}</strong>
    <nav class="actions">
      <button id="previewScript">预览脚本</button>
      <button id="exportScript">导出 AFSIM</button>
    </nav>
    <span id="readiness" class="status"></span>
  </header>
  <main class="workspace">
    <aside id="library" class="panel"></aside>
    <section class="map-shell">
      <canvas id="map" width="900" height="620"></canvas>
      <div id="mapHint" class="map-hint">点击左侧模板后，在地图上部署。</div>
    </section>
    <aside id="inspector" class="panel"></aside>
  </main>
  <dialog id="scriptDialog">
    <h2>AFSIM 脚本预览</h2>
    <pre id="scriptPreview"></pre>
    <button id="closePreview">关闭</button>
  </dialog>
`;
```

Add imports and functions in `D:\prj\afsim_scenario_editor\src\main.js`:

```js
import { buildExportBundle } from './afsim/exportBundle.js';
```

```js
function downloadText(fileName, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

document.querySelector('#previewScript').addEventListener('click', () => {
  const bundle = buildExportBundle(scenario);
  document.querySelector('#scriptPreview').textContent =
    bundle.report.status === 'blocked'
      ? JSON.stringify(bundle.report, null, 2)
      : bundle.scriptText;
  document.querySelector('#scriptDialog').showModal();
});

document.querySelector('#closePreview').addEventListener('click', () => {
  document.querySelector('#scriptDialog').close();
});

document.querySelector('#exportScript').addEventListener('click', () => {
  const bundle = buildExportBundle(scenario);
  if (bundle.report.status === 'blocked') {
    alert('存在阻塞错误，无法导出。请查看右侧校验信息。');
    return;
  }
  downloadText(bundle.scriptFileName, bundle.scriptText);
  downloadText(bundle.reportFileName, JSON.stringify(bundle.report, null, 2));
});
```

- [ ] **Step 4: 补充预览样式**

Append to `D:\prj\afsim_scenario_editor\src\styles.css`:

```css
.actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
  margin-right: 12px;
}

button {
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  padding: 6px 10px;
  cursor: pointer;
}

dialog {
  width: min(880px, 92vw);
  border: 1px solid #cbd5e1;
  border-radius: 8px;
}

#scriptPreview {
  max-height: 60vh;
  overflow: auto;
  padding: 12px;
  border-radius: 6px;
  color: #e2e8f0;
  background: #0f172a;
}
```

- [ ] **Step 5: 运行全量测试和手工导出**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
npm test
```

Expected: PASS，输出包含 `# fail 0`。

Manual check: open `http://localhost:5173`, click `预览脚本`. Expected: modal shows generated script for sample scenario. Click `导出 AFSIM`. Expected: browser downloads `.afsim` and `.validation.json`.

- [ ] **Step 6: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor/src/main.js afsim_scenario_editor/src/styles.css afsim_scenario_editor/tests/exportBundle.test.js
git commit -m "feat: preview and export afsim scripts"
```

---

### Task 8: 保存/打开 Scenario JSON 与最终验证

**Files:**
- Modify: `D:\prj\afsim_scenario_editor\src\main.js`
- Modify: `D:\prj\afsim_scenario_editor\src\styles.css`
- Create: `D:\prj\afsim_scenario_editor\README.md`

- [ ] **Step 1: 添加保存和打开控件**

Modify the `actions` section in `D:\prj\afsim_scenario_editor\src\main.js`:

```js
<nav class="actions">
  <button id="saveScenario">保存 JSON</button>
  <label class="file-button">
    打开 JSON
    <input id="openScenario" type="file" accept="application/json,.json">
  </label>
  <button id="previewScript">预览脚本</button>
  <button id="exportScript">导出 AFSIM</button>
</nav>
```

Add event handlers in `D:\prj\afsim_scenario_editor\src\main.js`:

```js
document.querySelector('#saveScenario').addEventListener('click', () => {
  downloadText(`${scenario.metadata.name}.scenario.json`, JSON.stringify(scenario, null, 2));
});

document.querySelector('#openScenario').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const text = await file.text();
  scenario = JSON.parse(text);
  selectedPlatformId = scenario.platforms[0]?.id ?? null;
  render();
});
```

- [ ] **Step 2: 补充文件按钮样式**

Append to `D:\prj\afsim_scenario_editor\src\styles.css`:

```css
.file-button {
  display: inline-flex;
  align-items: center;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: #ffffff;
  padding: 6px 10px;
  font-size: 13px;
  cursor: pointer;
}

.file-button input {
  display: none;
}
```

- [ ] **Step 3: 写 README**

Create `D:\prj\afsim_scenario_editor\README.md`:

```md
# AFSIM 轻量化想定编辑器原型

这是一个无外部依赖的浏览器原型，用于验证地图优先的 AFSIM 想定编辑流程。

## 运行

```powershell
cd D:\prj\afsim_scenario_editor
python -m http.server 5173
```

打开 `http://localhost:5173`。

## 测试

```powershell
cd D:\prj\afsim_scenario_editor
npm test
```

## 首版能力

- 部署战斗机、ISR 无人机、水面舰艇、地面雷达。
- 显示二维 Canvas 地图和航路。
- 保存和打开 Scenario JSON。
- 校验平台、阵营、组件兼容性、航路和行为预设。
- 预览和导出 `.afsim` 脚本及 `.validation.json` 报告。
```

- [ ] **Step 4: 运行最终自动化测试**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
npm test
```

Expected: PASS，输出包含 `# fail 0`。

- [ ] **Step 5: 运行最终手工冒烟**

Run:

```powershell
cd D:\prj\afsim_scenario_editor
python -m http.server 5173
```

Manual checks:

- Open `http://localhost:5173`.
- Click `ISR 无人机` in the left panel, then click the map.
- Confirm the platform appears on the map and the right panel selects it.
- Click `保存 JSON` and confirm a `.scenario.json` file downloads.
- Click `预览脚本` and confirm the script modal opens.
- Click `导出 AFSIM` and confirm `.afsim` plus `.validation.json` download.

- [ ] **Step 6: Commit**

Run only inside a git repository:

```powershell
git add afsim_scenario_editor
git commit -m "feat: save and load scenario json"
```

---

## Self-Review

Spec coverage:

- 地图优先工作台：Task 1, Task 5, Task 6。
- 左侧装备模型库：Task 3, Task 5。
- 右侧选中装备信息：Task 5。
- Scenario JSON 事实来源：Task 2。
- 海空联合模板：Task 3。
- 校验与字段回链数据：Task 3, Task 5。
- AFSIM 脚本导出：Task 4, Task 7。
- 保存和打开 Scenario JSON：Task 8。
- 三个样例想定：Task 2, Task 4。
- 浏览器冒烟验证：Task 1, Task 6, Task 7, Task 8。

Known implementation constraints:

- Canvas 地图使用本地经纬度投影和网格背景，满足首版离线原型验证；如果目标环境确认可用在线或离线瓦片，可在后续计划中替换为 MapLibre 或 Leaflet。
- 生成脚本采用模板化 AFSIM-like 文本结构；在接入具体 AFSIM 版本后，应新增一轮模板校准任务，把语法与目标版本对齐。
