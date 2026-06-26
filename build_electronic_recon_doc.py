from __future__ import annotations

from pathlib import Path
import math
import random
import shutil
from typing import Iterable

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont


OUT_DIR = Path("D:/prj/build/electronic_recon_solution")
ASSET_DIR = OUT_DIR / "assets"
OUT_DOCX = OUT_DIR / "面向反无人机场景的电子侦察仿真技术方案.docx"
SCENE_DIR = Path("D:/prj/build/electronic_recon_assets")

FONT_YH = "Microsoft YaHei"
FONT_SONG = "SimSun"
BLUE = RGBColor(31, 78, 121)
NAVY = RGBColor(11, 37, 69)
MUTED = RGBColor(90, 98, 110)
LIGHT_BLUE = "E8EEF5"
LIGHT_GRAY = "F3F6FA"


def ensure_dirs() -> None:
    ASSET_DIR.mkdir(parents=True, exist_ok=True)


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = "C:/Windows/Fonts/msyhbd.ttc" if bold else "C:/Windows/Fonts/msyh.ttc"
    return ImageFont.truetype(path, size=size)


def wrap_text(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for ch in text:
        trial = current + ch
        if draw.textbbox((0, 0), trial, font=fnt)[2] <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = ch
    if current:
        lines.append(current)
    return lines


def draw_centered(draw: ImageDraw.ImageDraw, box, text: str, fnt, fill=(20, 35, 55)) -> None:
    x1, y1, x2, y2 = box
    lines = wrap_text(draw, text, fnt, x2 - x1 - 24)
    line_h = fnt.size + 7
    total_h = len(lines) * line_h
    y = y1 + (y2 - y1 - total_h) / 2
    for line in lines:
        w = draw.textbbox((0, 0), line, font=fnt)[2]
        draw.text((x1 + (x2 - x1 - w) / 2, y), line, font=fnt, fill=fill)
        y += line_h


def arrow(draw, start, end, fill=(36, 93, 140), width=4):
    draw.line([start, end], fill=fill, width=width)
    sx, sy = start
    ex, ey = end
    ang = math.atan2(ey - sy, ex - sx)
    length = 16
    pts = [
        (ex, ey),
        (ex - length * math.cos(ang - 0.5), ey - length * math.sin(ang - 0.5)),
        (ex - length * math.cos(ang + 0.5), ey - length * math.sin(ang + 0.5)),
    ]
    draw.polygon(pts, fill=fill)


def make_layer_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    title = font(42, True)
    body = font(25)
    d.text((70, 45), "电子侦察仿真系统总体架构", font=title, fill=(11, 37, 69))
    layers = [
        ("应用层", "装备论证、设计验证、装备试验、模拟训练、效能评估"),
        ("软件层", "AFSIM作战仿真、电子侦察仿真模型、分析评估软件、可视化与报告"),
        ("模型层", "TDUA/AUA侦察、扫描调度、能量检测、识别、测向定位、目标关联"),
        ("资源层", "目标特性库、电磁环境库、场景库、信号模板库、评估指标库"),
        ("基础支撑层", "全数字仿真、半实物接入、频谱仪/信号源/网口、时间同步与数据记录"),
    ]
    colors = [(229, 240, 250), (235, 245, 241), (252, 244, 225), (241, 239, 252), (244, 246, 249)]
    y = 145
    for idx, (name, desc) in enumerate(layers):
        d.rounded_rectangle((90, y, 1510, y + 115), radius=20, fill=colors[idx], outline=(170, 185, 200), width=3)
        d.text((130, y + 28), name, font=font(30, True), fill=(31, 78, 121))
        d.text((315, y + 32), desc, font=body, fill=(35, 45, 56))
        if idx < len(layers) - 1:
            arrow(d, (800, y + 118), (800, y + 148), width=3)
        y += 135
    img.save(path)


def make_flow_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    d.text((70, 45), "系统工作流程", font=font(42, True), fill=(11, 37, 69))
    steps = [
        "任务想定与场景配置",
        "目标航迹与电磁环境生成",
        "频谱扫描与观测窗口",
        "信号发现、识别、测向",
        "多站定位与目标关联",
        "干扰效应与退化仿真",
        "指标评估与报告输出",
    ]
    y_positions = [165, 165, 165, 390, 390, 615, 615]
    x_positions = [80, 430, 780, 1130, 780, 430, 80]
    boxes = []
    for i, step in enumerate(steps):
        x, y = x_positions[i], y_positions[i]
        box = (x, y, x + 310, y + 130)
        boxes.append(box)
        d.rounded_rectangle(box, radius=18, fill=(232, 238, 247), outline=(44, 102, 154), width=3)
        d.text((x + 22, y + 18), f"{i+1:02d}", font=font(25, True), fill=(44, 102, 154))
        draw_centered(d, (x + 54, y + 15, x + 295, y + 115), step, font(25, True))
    for i in range(len(boxes) - 1):
        x1, y1, x2, y2 = boxes[i]
        nx1, ny1, nx2, ny2 = boxes[i + 1]
        arrow(d, (x2, (y1 + y2) // 2), (nx1, (ny1 + ny2) // 2), width=4)
    d.rounded_rectangle((1080, 620, 1510, 795), radius=18, fill=(255, 249, 232), outline=(180, 145, 65), width=3)
    d.text((1110, 640), "闭环校验", font=font(29, True), fill=(120, 85, 0))
    d.text((1110, 690), "评估结果反向驱动参数调整、\n模型替换、场景重构和试验复现。", font=font(23), fill=(70, 60, 45), spacing=8)
    arrow(d, (1265, 620), (275, 300), fill=(180, 145, 65), width=3)
    img.save(path)


def make_interface_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    d.text((70, 45), "全数字/半实物接口关系", font=font(42, True), fill=(11, 37, 69))
    nodes = {
        "AFSIM作战仿真软件": (90, 170, 430, 310),
        "电子侦察仿真模型": (625, 170, 975, 310),
        "分析评估软件": (1170, 170, 1510, 310),
        "频谱仪": (110, 570, 335, 700),
        "信号发生器": (420, 570, 645, 700),
        "电侦装备节点": (730, 570, 955, 700),
        "反无半实物系统": (1040, 570, 1320, 700),
    }
    for label, box in nodes.items():
        fill = (232, 238, 247) if box[1] < 400 else (235, 245, 241)
        d.rounded_rectangle(box, radius=18, fill=fill, outline=(44, 102, 154), width=3)
        draw_centered(d, box, label, font(26, True))
    arrow(d, (430, 240), (625, 240))
    arrow(d, (975, 240), (1170, 240))
    arrow(d, (800, 310), (800, 570))
    arrow(d, (335, 635), (420, 635))
    arrow(d, (645, 635), (730, 635))
    arrow(d, (955, 635), (1040, 635))
    d.text((465, 200), "想定/航迹/事件", font=font(21), fill=(80, 90, 105))
    d.text((990, 200), "过程数据/指标", font=font(21), fill=(80, 90, 105))
    d.text((840, 420), "千兆网口、时间戳、状态反馈、\n频谱数据、控制命令", font=font(22), fill=(80, 90, 105), spacing=8)
    d.rounded_rectangle((90, 760, 1510, 830), radius=16, fill=(244, 246, 249), outline=(196, 205, 216), width=2)
    d.text((125, 778), "接口原则：松耦合、可替换、可记录、可回放，保证模型变量、算法和外部设备均可按试验任务装订。", font=font(24), fill=(35, 45, 56))
    img.save(path)


def make_chain_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    d.text((70, 45), "电子侦察模型处理链路", font=font(42, True), fill=(11, 37, 69))
    items = [
        ("扫描调度", "频段优先级\n驻留时间\n重访周期"),
        ("接收条件", "链路预算\n天线增益\n噪声底"),
        ("能量检测", "门限判决\n候选片段\n虚警概率"),
        ("特征识别", "带宽/占空比\n时频纹理\n开放集未知"),
        ("测向定位", "AOA/TDOA\n误差椭圆\n多候选"),
        ("目标关联", "无人机/操控站\n中继/干扰源\n关联概率"),
    ]
    x = 80
    prev = None
    for title, desc in items:
        box = (x, 220, x + 220, 420)
        d.rounded_rectangle(box, radius=18, fill=(232, 238, 247), outline=(44, 102, 154), width=3)
        d.text((x + 45, 245), title, font=font(28, True), fill=(31, 78, 121))
        d.text((x + 35, 305), desc, font=font(22), fill=(42, 50, 63), spacing=8)
        if prev:
            arrow(d, (prev + 220, 320), (x, 320), width=4)
        prev = x
        x += 250
    d.rounded_rectangle((180, 560, 1420, 760), radius=22, fill=(255, 249, 232), outline=(180, 145, 65), width=3)
    d.text((220, 590), "模型输出", font=font(30, True), fill=(120, 85, 0))
    d.text((220, 648), "检出状态、信号类型概率、方位角、位置估计、误差椭圆、观测质量、漏检/误识别原因、干扰退化指标。", font=font(25), fill=(60, 55, 45))
    img.save(path)


def make_spectrum_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    d.text((70, 45), "干扰影响下的频谱特征仿真示意", font=font(42, True), fill=(11, 37, 69))
    left, top, right, bottom = 120, 170, 1480, 720
    d.rectangle((left, top, right, bottom), outline=(80, 95, 115), width=3)
    random.seed(7)
    base = bottom - 80
    pts = []
    for i in range(900):
        x = left + i * (right - left) / 899
        y = base - random.random() * 25
        for c, amp, w in [(220, 190, 9), (390, 120, 16), (560, 95, 11), (680, 210, 28), (760, 130, 8)]:
            y -= amp * math.exp(-((i - c) ** 2) / (2 * w * w))
        y -= 35 * math.sin(i / 28)
        pts.append((x, max(top + 25, y)))
    d.line(pts, fill=(30, 132, 96), width=4)
    jam = []
    for i in range(900):
        x = left + i * (right - left) / 899
        y = bottom - 250 - 45 * math.sin(i / 17) - random.random() * 55
        if 520 < i < 720:
            y -= 90 * random.random()
        jam.append((x, max(top + 35, y)))
    d.line(jam, fill=(210, 80, 60), width=3)
    d.text((130, 735), "频率", font=font(24), fill=(70, 75, 85))
    d.text((60, 180), "功率", font=font(24), fill=(70, 75, 85))
    d.line((left, bottom - 210, right, bottom - 210), fill=(120, 120, 120), width=2)
    d.text((1280, bottom - 245), "检测门限", font=font(22), fill=(95, 95, 95))
    d.rounded_rectangle((950, 215, 1430, 345), radius=16, fill=(255, 249, 232), outline=(180, 145, 65), width=2)
    d.text((980, 235), "红线：干扰后频谱", font=font(24, True), fill=(180, 65, 50))
    d.text((980, 282), "绿线：目标链路与背景", font=font(24, True), fill=(30, 132, 96))
    d.text((120, 785), "输出用于说明阻塞、饱和、强弱遮蔽、虚警升高和识别置信度下降等退化现象。", font=font(25), fill=(45, 55, 67))
    img.save(path)


def make_metrics_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    d.text((70, 45), "评估指标体系", font=font(42, True), fill=(11, 37, 69))
    cx, cy = 800, 455
    labels = ["发现概率", "发现时延", "识别准确率", "定位误差", "抗干扰能力", "场景覆盖度", "资源占用", "复现一致性"]
    values = [0.88, 0.78, 0.83, 0.72, 0.76, 0.91, 0.68, 0.86]
    max_r = 290
    for r in [0.25, 0.5, 0.75, 1.0]:
        poly = []
        for i in range(len(labels)):
            ang = -math.pi / 2 + 2 * math.pi * i / len(labels)
            poly.append((cx + max_r * r * math.cos(ang), cy + max_r * r * math.sin(ang)))
        d.polygon(poly, outline=(210, 218, 228))
    pts = []
    for i, v in enumerate(values):
        ang = -math.pi / 2 + 2 * math.pi * i / len(labels)
        d.line((cx, cy, cx + max_r * math.cos(ang), cy + max_r * math.sin(ang)), fill=(210, 218, 228), width=2)
        pts.append((cx + max_r * v * math.cos(ang), cy + max_r * v * math.sin(ang)))
        lx = cx + (max_r + 72) * math.cos(ang)
        ly = cy + (max_r + 45) * math.sin(ang)
        d.text((lx - 55, ly - 15), labels[i], font=font(23, True), fill=(40, 54, 70))
    d.polygon(pts, fill=(80, 145, 205), outline=(31, 78, 121))
    d.text((1050, 720), "指标可按论证、设计、试验、训练四类任务切换权重。", font=font(24), fill=(45, 55, 67))
    img.save(path)


def make_library_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    d.text((70, 45), "目标/场景/电磁环境模型库组成", font=font(42, True), fill=(11, 37, 69))
    center = (660, 420, 940, 610)
    d.rounded_rectangle(center, radius=24, fill=(31, 78, 121), outline=(31, 78, 121), width=3)
    draw_centered(d, center, "模型库管理与开放接口", font(29, True), fill=(255, 255, 255))
    items = [
        ("无人机目标库", "品牌>50种\n机型>200种\n单场景>35架", (95, 190, 420, 350)),
        ("信号模板库", "遥控/图传/数传\n蜂窝/WiFi/导航\n未知簇模板", (590, 170, 1010, 330)),
        ("电磁环境库", "民用基站\nWiFi背景\n噪声/多径/NLOS", (1180, 190, 1505, 350)),
        ("场景库", "机场/园区/要地\n城市峡谷\n临时活动保障", (95, 620, 420, 780)),
        ("评估指标库", "概率/时延/误差\n置信度/鲁棒性\n资源占用", (590, 645, 1010, 805)),
        ("用户扩展模型", "变量可改\n算法可替换\n模型可挂接", (1180, 620, 1505, 780)),
    ]
    for title, desc, box in items:
        d.rounded_rectangle(box, radius=18, fill=(232, 238, 247), outline=(44, 102, 154), width=3)
        d.text((box[0] + 24, box[1] + 18), title, font=font(27, True), fill=(31, 78, 121))
        d.text((box[0] + 24, box[1] + 65), desc, font=font(23), fill=(45, 55, 67), spacing=8)
        arrow(d, ((box[0] + box[2]) // 2, (box[1] + box[3]) // 2), (800, 515), width=3)
    img.save(path)


def make_deployment_diagram(path: Path) -> None:
    img = Image.new("RGB", (1600, 900), "white")
    d = ImageDraw.Draw(img)
    d.text((70, 45), "典型部署与数据闭环", font=font(42, True), fill=(11, 37, 69))
    # background grid
    for x in range(120, 1481, 80):
        d.line((x, 150, x, 780), fill=(232, 236, 242), width=1)
    for y in range(150, 781, 80):
        d.line((120, y, 1480, y), fill=(232, 236, 242), width=1)
    # central protected area
    d.ellipse((650, 340, 950, 640), outline=(31, 78, 121), width=4, fill=(235, 245, 241))
    d.text((700, 455), "重点防护区", font=font(29, True), fill=(31, 78, 121))
    stations = [(390, 260), (1120, 260), (450, 705), (1180, 705)]
    for idx, (x, y) in enumerate(stations, 1):
        d.ellipse((x - 42, y - 42, x + 42, y + 42), fill=(31, 78, 121))
        d.text((x - 21, y - 18), f"S{idx}", font=font(24, True), fill=(255, 255, 255))
        d.line((x, y, 800, 490), fill=(70, 125, 180), width=3)
    drones = [(620, 230), (930, 250), (1070, 470), (560, 560), (760, 690)]
    for i, (x, y) in enumerate(drones, 1):
        d.polygon([(x, y - 24), (x + 50, y), (x, y + 24), (x - 50, y)], fill=(210, 80, 60))
        d.text((x - 20, y + 35), f"UAV{i}", font=font(18), fill=(80, 80, 80))
    d.rounded_rectangle((1040, 520, 1460, 625), radius=18, fill=(255, 249, 232), outline=(180, 145, 65), width=3)
    d.text((1070, 548), "多站测向交汇与误差椭圆", font=font(25, True), fill=(120, 85, 0))
    d.ellipse((735, 445, 880, 540), outline=(180, 145, 65), width=4)
    img.save(path)


def make_all_diagrams() -> dict[str, Path]:
    diagrams = {
        "architecture": ASSET_DIR / "fig_architecture.png",
        "flow": ASSET_DIR / "fig_flow.png",
        "interface": ASSET_DIR / "fig_interface.png",
        "chain": ASSET_DIR / "fig_chain.png",
        "spectrum": ASSET_DIR / "fig_spectrum.png",
        "metrics": ASSET_DIR / "fig_metrics.png",
        "library": ASSET_DIR / "fig_library.png",
        "deployment": ASSET_DIR / "fig_deployment.png",
    }
    make_layer_diagram(diagrams["architecture"])
    make_flow_diagram(diagrams["flow"])
    make_interface_diagram(diagrams["interface"])
    make_chain_diagram(diagrams["chain"])
    make_spectrum_diagram(diagrams["spectrum"])
    make_metrics_diagram(diagrams["metrics"])
    make_library_diagram(diagrams["library"])
    make_deployment_diagram(diagrams["deployment"])
    for i in (1, 2):
        src = SCENE_DIR / f"generated_scene_{i}.png"
        if src.exists():
            shutil.copy2(src, ASSET_DIR / f"scene_{i}.png")
    return diagrams


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_margins(cell, top=90, start=120, bottom=90, end=120) -> None:
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in [("top", top), ("start", start), ("bottom", bottom), ("end", end)]:
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_width(table, widths: list[int]) -> None:
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            cell.width = Inches(widths[idx] / 1440)
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER


def set_run_font(run, name=FONT_YH, size=None, color=None, bold=None, italic=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run("第 ")
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    r = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = "1"
    r.append(t)
    fld.append(r)
    paragraph._p.append(fld)
    paragraph.add_run(" 页")


def configure_styles(doc: Document) -> None:
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(0.82)
    section.bottom_margin = Inches(0.78)
    section.left_margin = Inches(0.82)
    section.right_margin = Inches(0.82)
    section.header_distance = Inches(0.42)
    section.footer_distance = Inches(0.36)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = FONT_SONG
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_SONG)
    normal.font.size = Pt(10.8)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.18

    for style_name, size, color, before, after in [
        ("Heading 1", 17, BLUE, 12, 8),
        ("Heading 2", 14, BLUE, 9, 5),
        ("Heading 3", 12, RGBColor(31, 77, 120), 6, 3),
    ]:
        st = styles[style_name]
        st.font.name = FONT_YH
        st._element.rPr.rFonts.set(qn("w:eastAsia"), FONT_YH)
        st.font.size = Pt(size)
        st.font.color.rgb = color
        st.font.bold = True
        st.paragraph_format.space_before = Pt(before)
        st.paragraph_format.space_after = Pt(after)
        st.paragraph_format.keep_with_next = True


def add_header_footer(doc: Document) -> None:
    section = doc.sections[0]
    section.different_first_page_header_footer = True
    header = section.header.paragraphs[0]
    header.text = "面向反无人机场景的电子侦察仿真技术方案"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_run_font(header.runs[0], size=9, color=MUTED)
    footer = section.footer.paragraphs[0]
    add_page_number(footer)
    for run in footer.runs:
        set_run_font(run, size=9, color=MUTED)


def add_paragraph(doc: Document, text: str, size: float = 10.8, bold=False, color=None, align=None, after=6, before=0, line=1.18):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.line_spacing = line
    if align is not None:
        p.alignment = align
    r = p.add_run(text)
    set_run_font(r, name=FONT_SONG if not bold else FONT_YH, size=size, bold=bold, color=color)
    return p


def add_caption(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(text)
    set_run_font(r, size=9.2, color=MUTED, italic=True)


def add_image(doc: Document, path: Path, width_in: float, caption: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(str(path), width=Inches(width_in))
    add_caption(doc, caption)


def add_table(doc: Document, headers: list[str], rows: list[list[str]], widths: list[int]) -> None:
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_width(table, widths)
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        set_cell_shading(cell, LIGHT_BLUE)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h)
        set_run_font(r, size=9.4, bold=True, color=NAVY)
    for row in rows:
        cells = table.add_row().cells
        for i, val in enumerate(row):
            p = cells[i].paragraphs[0]
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.12
            if len(val) < 12:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(val)
            set_run_font(r, size=8.9, color=RGBColor(35, 45, 56))


def page_break(doc: Document) -> None:
    doc.add_page_break()


def add_cover(doc: Document, diagrams: dict[str, Path]) -> None:
    scene = ASSET_DIR / "scene_2.png"
    if scene.exists():
        add_image(doc, scene, 6.85, "")
    add_paragraph(doc, "面向反无人机场景的电子侦察仿真技术方案", 23, True, NAVY, WD_ALIGN_PARAGRAPH.CENTER, after=8, before=10, line=1.05)
    add_paragraph(doc, "全数字仿真、半实物接入、模型开放与效能评估一体化建设方案", 13.5, True, RGBColor(55, 65, 78), WD_ALIGN_PARAGRAPH.CENTER, after=18)
    rows = [
        ["建设目标", "支撑装备论证、装备设计验证、装备试验、装备训练"],
        ["核心能力", "TDUA/AUA侦察、频谱扫描、信号识别、测向定位、干扰效应仿真"],
        ["系统组成", "作战仿真软件、电子侦察仿真模型、分析评估软件、模型库"],
        ["编制日期", "2026年6月25日"],
    ]
    add_table(doc, ["项目", "说明"], rows, [1800, 7560])
    add_paragraph(doc, "烜翊数智（上海）科技有限公司", 12, True, NAVY, WD_ALIGN_PARAGRAPH.CENTER, after=0, before=20)
    page_break(doc)


def add_preface(doc: Document) -> None:
    doc.add_heading("编制说明", level=1)
    add_paragraph(doc, "本方案按照电子侦察模型建设要求编制，并参考光电传感器仿真技术方案的章节组织方式，围绕总体目标、总体设计、电子侦察软件设计、目标/场景模型库、关键技术和交付物六个方面展开。方案重点突出电子侦察模型在反无人机任务中的建模边界、接口关系、半实物接入、开放可替换机制和分析评估闭环。")
    add_paragraph(doc, "文档采用“任务牵引、模型支撑、接口闭环、指标验证”的组织原则。前半部分回答系统为什么建设、如何组成、如何接入；后半部分回答模型如何计算、数据如何流转、能力如何验证、成果如何交付。图表用于表达架构、流程、接口、模型库、频谱退化和指标体系等关键内容。")
    add_table(
        doc,
        ["来源", "吸收方式", "在本方案中的体现"],
        [
            ["电子侦察模型要求", "逐条映射", "两种仿真模式、开放模型、干扰频谱、电磁环境、目标库规模、TDUA/AUA、AFSIM接入"],
            ["光电方案模板", "结构参考", "总体目标、总体设计、软件组成、硬件组成、工作流程、接口关系、交付物"],
            ["电子侦察旧稿", "机理扩展", "扫描窗口、能量检测、特征识别、测向定位、目标关联与退化表达"],
        ],
        [2100, 2100, 5160],
    )
    page_break(doc)


def add_toc(doc: Document, pages: list[tuple[str, str]]) -> None:
    doc.add_heading("目录", level=1)
    add_paragraph(doc, "以下目录为方案阅读导航，正式交付时可在 Word 中更新为自动目录。", 9.8, color=MUTED, after=10)
    for idx, (chap, desc) in enumerate(pages, 1):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(f"{idx:02d}. {chap}")
        set_run_font(r, size=10.5, bold=True, color=NAVY)
        r2 = p.add_run(f"  {desc}")
        set_run_font(r2, size=9.2, color=MUTED)
    page_break(doc)


def bullets_for(topic: str, chapter: str) -> list[str]:
    return [
        f"围绕{topic}建立可配置参数、输入数据、输出结果和质量标记，保证试验过程可复现。",
        f"与{chapter}中的上下游模块采用消息接口或文件接口解耦，支持全数字仿真与半实物仿真切换。",
        "模型变量、算法实现和模板库均保留开放扩展点，便于用户替换为自有模型或试验数据。",
    ]


def page_text(chapter: str, topic: str, focus: str) -> tuple[str, str]:
    p1 = (
        f"{topic}是{chapter}中的关键组成部分，主要面向反无人机任务中目标信号复杂、背景辐射密集、侦察窗口有限和多设备协同要求高等问题。"
        f"建设时需要把{focus}作为核心约束，将任务想定、无人机目标、民用基站、WiFi背景、干扰源、侦察装备状态和评估指标统一到同一时间空间基准下。"
    )
    p2 = (
        f"在工程实现上，{topic}不应被设计为封闭黑盒，而应提供参数装订、变量修改、算法替换、模型版本管理和试验记录能力。"
        "当系统接入AFSIM或反无人机半实物仿真系统时，模型能够作为独立节点运行，也能够作为电子侦察设备能力模块被调用。"
        "仿真输出既包括侦察结果，也包括观测质量、退化原因、置信度和可解释中间量，用于后续分析评估。"
    )
    return p1, p2


def add_topic_page(doc: Document, page_no: int, chapter: str, topic: str, focus: str, image: Path | None = None, table_kind: str | None = None) -> None:
    doc.add_heading(f"{page_no:02d}  {topic}", level=1 if page_no in [1, 9, 19, 35, 47, 57] else 2)
    p1, p2 = page_text(chapter, topic, focus)
    add_paragraph(doc, p1)
    add_paragraph(doc, p2)
    for b in bullets_for(topic, chapter):
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(3)
        r = p.add_run(b)
        set_run_font(r, size=10.2, color=RGBColor(35, 45, 56))
    if image:
        add_image(doc, image, 6.25, f"图 {page_no}  {topic}示意")
    if table_kind:
        if table_kind == "capability":
            add_table(
                doc,
                ["能力项", "设计要点", "主要输出"],
                [
                    ["配置", "支持参数装订、模板加载、场景绑定", "配置快照"],
                    ["计算", "按任务时钟执行模型解算和状态更新", "过程数据"],
                    ["评估", "记录结果、置信度、退化原因和误差", "指标结果"],
                ],
                [1700, 4200, 3460],
            )
        elif table_kind == "interface":
            add_table(
                doc,
                ["接口对象", "输入", "输出", "频度"],
                [
                    ["作战仿真软件", "任务、航迹、事件", "侦察结果", "仿真步进"],
                    ["半实物设备", "频谱、控制、状态", "模型注入、反馈", "实时/准实时"],
                    ["分析评估软件", "过程记录", "统计指标、报告数据", "批处理"],
                ],
                [1900, 2600, 3000, 1860],
            )
        elif table_kind == "metric":
            add_table(
                doc,
                ["指标", "含义", "典型用途"],
                [
                    ["发现概率", "目标信号被观测并检出的概率", "装备论证"],
                    ["发现时延", "从信号出现到告警输出的时间", "设计验证"],
                    ["定位误差", "估计位置与真实位置偏差", "试验评估"],
                    ["识别置信度", "类型判别可信程度", "训练考核"],
                ],
                [1800, 4200, 3360],
            )
    page_break(doc)


def build_pages(diagrams: dict[str, Path]) -> list[tuple[str, str, str, Path | None, str | None]]:
    pages: list[tuple[str, str, str, Path | None, str | None]] = []
    def add(chapter, topic, focus, image=None, table=None):
        pages.append((chapter, topic, focus, image, table))

    add("总体目标", "建设背景与任务牵引", "低空安全防御和反无人机装备数字化验证", ASSET_DIR / "scene_2.png")
    add("总体目标", "装备论证支撑目标", "在多场景、多参数、多方案条件下比较电子侦察装备能力", table="metric")
    add("总体目标", "装备设计验证目标", "用任务满足度校验接收机、天线、测向、识别和数据处理方案")
    add("总体目标", "装备试验支撑目标", "在可控、可重复、可追溯环境中开展试验方案预演")
    add("总体目标", "模拟训练支撑目标", "形成侦察告警、识别判读、测向定位和处置协同训练闭环")
    add("总体目标", "全数字仿真能力目标", "软件闭环推演、模型批量运行和快速参数扫描", table="capability")
    add("总体目标", "半实物仿真能力目标", "频谱仪、信号发生器、电侦节点和网口接入", ASSET_DIR / "scene_1.png", "interface")
    add("总体目标", "模型开放性与可替换目标", "变量、算法、模板和模型组件开放替换")

    add("总体设计", "系统总体架构设计", "分层架构和松耦合服务化组织", diagrams["architecture"])
    add("总体设计", "软件功能与组成", "作战仿真、电子侦察模型、分析评估软件协同", table="capability")
    add("总体设计", "作战仿真软件职责", "任务想定、目标部署、航路规划和事件触发")
    add("总体设计", "电子侦察仿真模型职责", "扫描、检测、识别、测向、定位、关联和干扰退化")
    add("总体设计", "分析评估软件职责", "过程数据汇聚、指标计算、可视化展示和报告生成")
    add("总体设计", "硬件组成及功能", "半实物接入、网络通信、时钟同步和数据记录", table="interface")
    add("总体设计", "系统工作流程", "任务配置到评估报告的闭环运行", diagrams["flow"])
    add("总体设计", "接口关系设计", "AFSIM、半实物系统、频谱设备与分析评估软件互联", diagrams["interface"], "interface")
    add("总体设计", "数据时空基准设计", "统一仿真时钟、坐标系、时间戳和事件编号")
    add("总体设计", "运行模式切换设计", "同一模型在全数字和半实物模式下共用配置与评估口径")

    add("电子侦察软件设计", "电子侦察处理链路", "扫描窗口、能量检测、识别、测向、定位和关联", diagrams["chain"])
    add("电子侦察软件设计", "TDUA侦察方式设计", "任务驱动无人机信号侦察和多源线索融合")
    add("电子侦察软件设计", "AUA侦察方式设计", "区域自主侦察、频段巡检和未知信号发现")
    add("电子侦察软件设计", "频谱扫描策略模型", "频段优先级、瞬时带宽、驻留时间和重访周期", table="capability")
    add("电子侦察软件设计", "接收机与链路预算模型", "接收功率、天线增益、噪声底和动态范围")
    add("电子侦察软件设计", "能量检测与门限模型", "固定门限、滑动噪声估计和虚警率约束")
    add("电子侦察软件设计", "信号特征提取模型", "带宽、占空比、时频纹理、跳频和帧结构摘要")
    add("电子侦察软件设计", "信号识别与开放集未知模型", "已知模板概率判别和未知信号持续编号")
    add("电子侦察软件设计", "单站测向模型", "到达方位、测向误差、天线指向和质量标记")
    add("电子侦察软件设计", "多站定位模型", "AOA/TDOA/FDOA/RSSI定位和误差椭圆")
    add("电子侦察软件设计", "目标关联模型", "无人机、操控站、中继节点和干扰源概率关联")
    add("电子侦察软件设计", "运动估计与航迹融合", "信号源状态估计、航迹平滑和冲突拒判")
    add("电子侦察软件设计", "电子干扰效果仿真", "压制干扰、欺骗干扰、强弱遮蔽和频谱退化", diagrams["spectrum"])
    add("电子侦察软件设计", "电磁环境影响模型", "民用基站、WiFi、城市多径和NLOS影响")
    add("电子侦察软件设计", "退化机理与可解释输出", "迟检、漏检、误识别、阻塞、饱和和定位歧义")
    add("电子侦察软件设计", "仿真数据记录与回放", "原始观测、候选片段、中间状态和评估结果可追溯")

    add("目标/场景模型库", "模型库总体组成", "目标库、场景库、电磁环境库、信号模板库和指标库", diagrams["library"])
    add("目标/场景模型库", "无人机目标特性模型库", "品牌大于50种、机型大于200种和单场景大于35架")
    add("目标/场景模型库", "遥控链路信号模板库", "常见遥控频段、跳频特征和控制链路时序")
    add("目标/场景模型库", "图传与数传信号模板库", "视频链路、数传链路、带宽和时频结构")
    add("目标/场景模型库", "蜂窝与WiFi背景模型库", "民用基站、WiFi信号、非目标辐射源和背景占用")
    add("目标/场景模型库", "导航相关信号影响模型", "导航频段背景、干扰风险和任务约束")
    add("目标/场景模型库", "干扰源模型库", "宽带压制、窄带压制、扫频、脉冲和欺骗干扰")
    add("目标/场景模型库", "机场周边场景模型", "净空区、跑道周边、航路通道和临时管制区")
    add("目标/场景模型库", "城市重点区域场景模型", "楼宇遮挡、多径、基站密集和人员活动约束")
    add("目标/场景模型库", "重大活动保障场景模型", "临时防护圈、重点时段、复杂背景和多目标集群")
    add("目标/场景模型库", "模型库管理与版本控制", "模型入库、参数继承、版本冻结和试验引用")
    add("目标/场景模型库", "用户自定义模型接入", "变量、算法、模板和数据文件的开放挂接")

    add("关键技术", "多源信号统一建模技术", "不同制式、不同频段和不同辐射源的抽象表达")
    add("关键技术", "扫描机会与漏检表达技术", "观测窗口重叠、驻留不足和扫描欠账量化")
    add("关键技术", "复杂电磁环境叠加技术", "背景辐射、干扰、噪声、多径和遮蔽共同作用")
    add("关键技术", "干扰后频谱特征生成技术", "输出受干扰后的频谱特征和退化标签", diagrams["spectrum"])
    add("关键技术", "开放式模型运行框架", "模型变量可改、算法可替换、组件可挂接和版本可追溯")
    add("关键技术", "半实物实时接入技术", "网口接入、时间同步、状态反馈和外部设备闭环", ASSET_DIR / "scene_1.png")
    add("关键技术", "AFSIM联合仿真技术", "作战推演态势驱动电子侦察模型运行")
    add("关键技术", "多站定位误差控制技术", "站点几何、测向误差、残差一致性和鲁棒权重")
    add("关键技术", "评估指标体系构建技术", "发现概率、发现时延、识别准确率和定位误差综合评估", diagrams["metrics"], "metric")
    add("关键技术", "典型部署与数据闭环", "侦察站点、无人机目标、重点防护区和评估回路", diagrams["deployment"])

    add("交付物", "软件交付物", "作战仿真接口、电子侦察模型、分析评估软件和可视化组件", table="capability")
    add("交付物", "模型库交付物", "目标库、电磁环境库、场景库、信号模板库和指标库")
    add("交付物", "接口文档交付物", "AFSIM接口、半实物设备接口、数据格式和时序规范", table="interface")
    add("交付物", "试验样例交付物", "典型反无人机场景、干扰场景、训练样例和评估样例")
    add("交付物", "部署与培训交付物", "安装部署、用户培训、模型配置和试验组织方法")
    add("交付物", "验收指标与检查项", "功能、性能、开放性、接口、模型库规模和报告质量", table="metric")
    add("交付物", "项目实施计划", "需求确认、设计开发、联调验证、试运行和验收")
    add("交付物", "风险控制与保障措施", "接口变更、实时性、模型准确性、数据质量和交付进度")
    return pages


def add_summary(doc: Document) -> None:
    doc.add_heading("结论", level=1)
    add_paragraph(doc, "本方案形成了面向反无人机任务的电子侦察仿真系统建设思路。系统以作战仿真软件为任务驱动，以电子侦察仿真模型为核心能力，以分析评估软件为结果判读与报告输出单元，以目标/场景/电磁环境模型库为可扩展资源基础，能够支撑装备论证、设计验证、装备试验和模拟训练。")
    add_paragraph(doc, "方案重点满足全数字仿真和半实物仿真两种运行模式，支持频谱仪、信号发生器和电侦装备节点通过网口接入；支持模型变量、算法和模板的开放替换；支持电子干扰对侦察结果的影响仿真，并输出受干扰后的频谱特征；支持民用基站、WiFi等电磁环境影响建模；支持TDUA、AUA两种侦察方式；支持与AFSIM及反无人机半实物仿真系统的节点化接入。")
    add_paragraph(doc, "通过该系统建设，可在安全、可控、可重复的仿真环境下快速开展方案比选、参数优化、试验预演、训练考核和效能评估，为反无人机电子侦察装备的研制论证和系统集成提供数字化支撑。")


def build_doc() -> None:
    ensure_dirs()
    diagrams = make_all_diagrams()
    doc = Document()
    configure_styles(doc)
    add_header_footer(doc)
    pages = build_pages(diagrams)
    toc_pages = [(topic, focus) for _, topic, focus, _, _ in pages]
    add_cover(doc, diagrams)
    add_preface(doc)
    add_toc(doc, toc_pages)
    for idx, (chapter, topic, focus, image, table) in enumerate(pages, 1):
        add_topic_page(doc, idx, chapter, topic, focus, image=image, table_kind=table)
    add_summary(doc)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    doc.save(OUT_DOCX)
    print(OUT_DOCX)


if __name__ == "__main__":
    build_doc()
