#include "Tape5Generator.h"

#include <QStringList>

static QString iField(int v, int width) {
    return QString::number(v).rightJustified(width, QLatin1Char(' '));
}

static QString fField(double v, int width, int prec) {
    return QString::number(v, 'f', prec).rightJustified(width, QLatin1Char(' '));
}

static QString card1Line(const Tape5Params& p) {
    const int vals[48] = {
        p.iemsct, p.imodel, p.m1, p.m2, p.m3, p.m4, p.m5, p.m6,
        p.mdef, p.mvsaZ, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0,
        0, 0, 0, 0, 0, 0, 0, 0
    };
    QString s;
    for (int v : vals) {
        s += iField(v, 3);
    }
    return s;
}

static QString card2Lines(const Tape5Params& p) {
    const int row1[17] = {
        p.ihaze, p.h1vis, p.iseasn, p.ivulcn, p.igrad,
        0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    };
    QString line1;
    for (int v : row1) {
        line1 += iField(v, 5);
    }
    QString line2;
    line2 += fField(p.visKm, 10, 3);
    line2 += fField(0.0, 10, 3);
    line2 += fField(0.0, 10, 3);
    line2 += fField(0.0, 10, 3);
    line2 += fField(0.0, 10, 3);
    return line1 + QLatin1Char('\n') + line2;
}

static QString card3Line(const Tape5Params& p) {
    QString s;
    s += iField(p.itype, 5);
    s += fField(p.h1, 10, 3);
    s += fField(p.h2, 10, 3);
    s += fField(p.range, 10, 3);
    s += fField(p.beta, 10, 3);
    s += fField(p.ro, 10, 3);
    s += fField(p.len, 10, 3);
    s += fField(0.0, 10, 3);
    s += fField(0.0, 10, 3);
    s += fField(p.phi, 10, 3);
    return s;
}

static QString card4Line() {
    QString s;
    for (int i = 0; i < 10; ++i) {
        s += iField(0, 5);
    }
    return s;
}

static QString card5Line(const Tape5Params& p) {
    QString s;
    s += fField(p.v1, 10, 3);
    s += fField(p.v2, 10, 3);
    s += fField(p.dv, 10, 3);
    s += fField(p.fwhm, 10, 3);
    s += fField(0.0, 10, 3);
    return s;
}

QString Tape5Generator::generate(const Tape5Params& p) {
    QString out;
    out += card1Line(p);
    out += QLatin1Char('\n');
    out += card2Lines(p);
    out += QLatin1Char('\n');
    out += card3Line(p);
    out += QLatin1Char('\n');
    out += card4Line();
    out += QLatin1Char('\n');
    out += card5Line(p);
    out += QLatin1Char('\n');
    return out;
}
