# 无人机任务规划软件 Qt 桌面 UI 设计

本目录是无人机训练模拟器任务规划软件的 Qt 桌面端 UI 设计交付。由于当前会话没有可用的 Figma 写入工具，设计稿先以本地 SVG/HTML 形式交付，后续可导入或复刻到 Figma。

## 文件

- `index.html`：本地预览页。
- `qt-desktop-ui.svg`：1440×900 主界面设计稿。

## Qt 控件映射

- 主窗口：`QMainWindow`
- 菜单栏：`QMenuBar`，包含 文件、编辑、视图、任务、工具、帮助。
- 主工具栏：`QToolBar`，包含新建任务、打开任务包、保存任务包、导出规划 JSON、校验。
- 左侧资源库：`QDockWidget` + `QTabWidget` + `QListView/QTableView` + `QFormLayout`
- 中心地图：`QGraphicsView` 或 QML `Map`/自研瓦片视图，支持离线 XYZ/TMS 瓦片、目标点、地面站覆盖圈、航路折线、航路点拖拽。
- 底部航路表：`QTableView`，展示航路点、坐标、高度、速度和动作。
- 右侧任务管理：`QDockWidget` + `QTreeView` + 模板按钮组 + `QFormLayout` + 校验问题列表。
- 状态栏：`QStatusBar`，展示坐标、缩放级别、编辑模式、未保存状态和瓦片加载状态。

## 设计原则

- 地图居中，任务规划动作围绕地图完成。
- 左侧负责可复用资源，右侧负责当前任务结构和对象属性。
- 校验问题可定位到任务树节点、地图对象或属性字段。
- 视觉风格采用浅色工业控制台，信息密度高、边界清晰，适合训练准备场景。
