#pragma once

#include <QString>

/** 根据界面参数生成 MODTRAN 5 所需的 tape5 文本（卡片式输入）。
 *  字段含义请参考 MODTRAN 5 用户手册中 Tape5 说明；此处覆盖常用辐射传输场景所需项。 */
struct Tape5Params {
    // CARD 1 — 模式与大气模型编号等（整型）
    int iemsct = 0;   // 光谱输出类型：0 透射，1 热辐射+散射，2 包含太阳，3 太阳辐照度等
    int imodel = 2;   // 大气模型：1 热带，2 中纬夏，3 中纬冬，4 亚北极夏，5 亚北极冬，6 US76
    int m1 = 2;       // CO2 等痕量气体剖面类型（依手册）
    int m2 = 2;       // 剖面缩放选项
    int m3 = 1;
    int m4 = 0;
    int m5 = 0;
    int m6 = 0;       // 季节/气溶胶季节剖面
    int mdef = 0;     // 用户自定义剖面
    int mvsaZ = 0;

    // CARD 2 — 气溶胶与地表反射（常用项）
    int ihaze = 1;    // 霾模型：1 农村，2 海军海洋，3 海洋，4 城市，5 用户等（依安装版本）
    int h1vis = 23;   // 与能见度/剖面相关的内部标志（常用默认）
    int iseasn = 0;   // 季节标志
    int ivulcn = 0;
    int igrad = 0;
    // CARD 3 — 路径几何（浮点，单位 km 或度，依 ITYPE）
    int itype = 3;    // 路径类型：2 斜程，3 水平等（见手册）
    double h1 = 0.0;  // 路径端点 1 高度 km
    double h2 = 0.0;  // 路径端点 2 高度 km
    double range = 1.0; // 水平距离 km（水平路径时常用）
    double beta = 0.0;  // 俯仰/天顶角相关（依 ITYPE）
    double ro = 0.0;
    double len = 0.0;
    double phi = 0.0;

    // CARD 5 — 光谱范围（波数 cm^-1）
    double v1 = 0.0;
    double v2 = 2000.0;
    double dv = 1.0;
    double fwhm = 0.0;

    // CARD 2 扩展：能见度 km（浮点，写入 CARD 2 第二行或子卡 — 本模板用第二行）
    double visKm = 23.0;
};

class Tape5Generator {
public:
    static QString generate(const Tape5Params& p);
};
