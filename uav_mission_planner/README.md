# UAV Mission Planner

本项目是无人机训练模拟器任务规划软件的首版本地浏览器工具。

## 运行

```powershell
cd D:\prj\uav_mission_planner
python -m http.server 5174
```

打开 `http://localhost:5174`。

## 测试

```powershell
cd D:\prj\uav_mission_planner
npm test
```

如果当前环境没有 `npm`，可使用内置 Node 直接运行：

```powershell
& 'C:\Users\meili\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' --test tests/*.test.js
```

## 首版能力

- 管理地图库、机场库、地面站库和目标点。
- 支持离线 XYZ/TMS 瓦片路径模板。
- 使用训练科目模板创建任务和子任务。
- 在地图工作台显示资源、通信覆盖圈、航路和航路点。
- 在航路模式下点击地图新增航路点。
- 保存和打开任务包 JSON。
- 校验任务包并导出规划 JSON。

## 离线瓦片路径

地图库使用 `{z}/{x}/{y}` 路径模板，例如：

```text
tiles/coast/{z}/{x}/{y}.png
```

TMS 瓦片会在加载时翻转 y 坐标。

## 手工验收

1. 打开 `http://localhost:5174`。
2. 确认左侧资源库显示地图库、机场库、地面站库和目标点。
3. 确认地图区域显示示例目标、地面站覆盖圈和航路。
4. 点击 `航路` 模式，再点击地图，确认新增航路点。
5. 点击 `保存任务包`，确认下载 `.task-package.json`。
6. 点击 `打开任务包` 并选择刚保存的文件，确认任务恢复。
7. 点击 `导出 JSON`，确认下载 `.planning.json`。
