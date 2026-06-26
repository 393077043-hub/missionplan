export function renderResourcePanel(container, viewModel, handlers) {
  container.innerHTML = `
    <h2>资源库</h2>
    <div class="tabs">
      ${viewModel.resourceTabs.map((tab) => `
        <button type="button" class="${tab.id === viewModel.activeLibrary ? 'active' : ''}" data-library="${tab.id}">
          ${tab.label}
        </button>
      `).join('')}
    </div>
    <input class="search" placeholder="搜索资源" aria-label="搜索资源">
    <div class="list">
      ${viewModel.activeResources.map((resource) => `
        <button type="button" class="list-item" data-resource-id="${resource.id}">
          <strong>${resource.name}</strong>
          <span>${resource.id}</span>
        </button>
      `).join('')}
    </div>
  `;
  container.querySelectorAll('[data-library]').forEach((button) => {
    button.addEventListener('click', () => handlers.onLibraryChange(button.dataset.library));
  });
  container.querySelectorAll('[data-resource-id]').forEach((button) => {
    button.addEventListener('click', () => handlers.onSelect(button.dataset.resourceId));
  });
}

export function renderMissionPanel(container, viewModel, handlers) {
  container.innerHTML = `
    <h2>任务管理</h2>
    <div class="button-row">
      <button type="button" data-action="new-recon">侦察巡逻</button>
      <button type="button" data-action="new-route">新增航路点</button>
    </div>
    <section class="section">
      <h3>任务树</h3>
      ${viewModel.missionTree.map((mission) => `
        <div class="tree-node">
          <strong>${mission.name}</strong>
          ${mission.subtasks.map((subtask) => `<div class="tree-child">${subtask.name} / ${subtask.routeId}</div>`).join('')}
        </div>
      `).join('')}
    </section>
    <section class="section">
      <h3>航路摘要</h3>
      ${viewModel.routeSummaries.map((route) => `
        <button type="button" class="list-item" data-route-id="${route.id}">
          <strong>${route.name}</strong>
          <span>${route.waypointCount} 点 / ${route.distanceKm.toFixed(1)} km</span>
        </button>
      `).join('')}
    </section>
    <section class="section">
      <h3>校验</h3>
      <div class="readiness ${viewModel.readiness.status}">${viewModel.readiness.status}</div>
      ${viewModel.readiness.issues.map((issue) => `
        <button type="button" class="issue ${issue.severity}" data-entity-id="${issue.entityId}">
          ${issue.message}
        </button>
      `).join('')}
    </section>
  `;
  container.querySelector('[data-action="new-route"]')?.addEventListener('click', handlers.onAddRoutePoint);
  container.querySelectorAll('[data-route-id]').forEach((button) => {
    button.addEventListener('click', () => handlers.onSelect(button.dataset.routeId));
  });
  container.querySelectorAll('[data-entity-id]').forEach((button) => {
    button.addEventListener('click', () => handlers.onSelect(button.dataset.entityId));
  });
}
