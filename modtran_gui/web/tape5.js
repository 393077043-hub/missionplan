/**
 * MODTRAN ® 5.2.1 tape5 / rootname.tp5 文本生成
 * 依据《MODTRAN_R_5.2.1.pdf》§2.1 卡片顺序与 FORMAT 行宽。
 * 最小必选链：CARD 1 + 1A + 2 + 3 + 4 + 5；IEMSCT=2/4 时追加 CARD 3A1、3A2。
 */
(function (global) {
  'use strict';

  function clip(s, n) {
    s = s == null ? '' : String(s);
    return s.slice(0, n);
  }

  /** Fortran A 字段：左对齐、右侧补空 */
  function aField(s, w) {
    return clip(s, w).padEnd(w, ' ');
  }

  function a1(ch) {
    var c = clip(ch || ' ', 1);
    return c.length ? c[0] : ' ';
  }

  /** 整数 Iw，右对齐 */
  function iField(n, w) {
    var v = Math.trunc(Number(n));
    if (!isFinite(v)) v = 0;
    var t = String(v);
    if (t.length > w) t = t.slice(-w);
    return t.padStart(w, ' ');
  }

  /** 浮点 Fw.d，右对齐 */
  function fField(v, w, d) {
    var x = Number(v);
    if (!isFinite(x)) x = 0;
    var s = x.toFixed(d);
    if (s.length > w) s = x.toExponential(Math.max(0, d - 1));
    if (s.length > w) s = s.slice(0, w);
    return s.padStart(w, ' ');
  }

  /**
   * CARD 1 FORMAT (4A1, I1, A1, I4, 10I5, 1X, I4, F8.0, A7)
   * MODTRN,SPEED,BINARY,LYMOLC,MODEL,T_BEST,ITYPE,IEMSCT,IMULT,M1..M6,MDEF,I_RD2C, [1X], NOPRNT,TPTEMP,SURREF
   */
  function card1(p) {
    var s = '';
    s += a1(p.modtrn);
    s += a1(p.speed);
    s += a1(p.binary);
    s += a1(p.lymolc);
    s += iField(p.model, 1);
    s += a1(p.t_best);
    s += iField(p.itype, 4);
    s += iField(p.iemsct, 5);
    s += iField(p.imult, 5);
    s += iField(p.m1, 5);
    s += iField(p.m2, 5);
    s += iField(p.m3, 5);
    s += iField(p.m4, 5);
    s += iField(p.m5, 5);
    s += iField(p.m6, 5);
    s += iField(p.mdef, 5);
    s += iField(p.i_rd2c, 5);
    s += ' ';
    s += iField(p.noprnt, 4);
    s += fField(p.tptemp, 8, 1);
    s += aField(p.surref, 7);
    return s;
  }

  /**
   * CARD 1A FORMAT(3A1, I3, F4.0, F10.0, 2A10, 2A1, 4(1X, A1), F10.0, A1, F9.0, 3F10.0, I10)
   */
  function card1a(p) {
    var s = '';
    s += a1(p.dis);
    s += a1(p.disazm);
    s += a1(p.disalb);
    s += iField(p.nstr, 3);
    s += fField(p.sfwhm, 4, 1);
    s += fField(p.co2mx, 10, 1);
    s += aField(p.h2ostr, 10);
    s += aField(p.o3str, 10);
    s += a1(p.c_prof);
    s += a1(p.lsunfl);
    s += ' ' + a1(p.lbmnm);
    s += ' ' + a1(p.lfltnm);
    s += ' ' + a1(p.h2oaer);
    s += ' ' + a1(p.cdtdir);
    s += fField(p.solcon, 10, 1);
    s += a1(p.cdastm);
    s += fField(p.astmc, 9, 2);
    s += fField(p.astmx, 10, 3);
    s += fField(p.astmo, 10, 3);
    s += fField(p.aerrh, 10, 2);
    s += iField(p.nssalb, 10);
    return s;
  }

  /** CARD 1A1 FORMAT (A256) — LSUNFL = T/t 时读取 */
  function card1a1(p) {
    return aField(p.usrsun || '', 256);
  }

  /** CARD 1A2 FORMAT (A256) — LBMNAM = T,t,4,2 时读取 */
  function card1a2(p) {
    return aField(p.bmname || '', 256);
  }

  /** CARD 1A3 FORMAT (A256) — LFLTNM = T/t 时读取 */
  function card1a3(p) {
    return aField(p.filtnm || '', 256);
  }

  /** CARD 1A4 FORMAT (A256) — CDTDIR = T/t 时读取 */
  function card1a4(p) {
    return aField(p.datdir || '', 256);
  }

  function lbmnmTriggersCard1a2(c) {
    var x = a1(c);
    return x === 'T' || x === 't' || x === '4' || x === '2';
  }

  function cdtdirTriggersCard1a4(c) {
    var x = a1(c);
    return x === 'T' || x === 't';
  }

  function lsunflTriggersCard1a1(c) {
    var x = a1(c);
    return x === 'T' || x === 't';
  }

  function lfltnmTriggersCard1a3(c) {
    var x = a1(c);
    return x === 'T' || x === 't';
  }

  /**
   * CARD 2 FORMAT (A2, I3, A1, I4, A3, I2, 3I5, 5F10.5)
   */
  function card2(p) {
    var s = '';
    s += aField(p.aplus, 2);
    s += iField(p.ihaze, 3);
    s += a1(p.cnovam);
    s += iField(p.iseasn, 4);
    s += aField(p.aruss, 3);
    s += iField(p.ivulcn, 2);
    s += iField(p.icstl, 5);
    s += iField(p.icld, 5);
    s += iField(p.ivsa, 5);
    s += fField(p.vis, 10, 5);
    s += fField(p.wss, 10, 5);
    s += fField(p.whh, 10, 5);
    s += fField(p.rainrt, 10, 5);
    s += fField(p.gndalt, 10, 5);
    return s;
  }

  /**
   * ICLD = 1–10：备用 CARD 2A，FORMAT(3F8.0, 2I4, 6F8.0)。全 -9 表示采用云型默认（手册示例行）。
   */
  function card2aWaterAlternate() {
    var s = '';
    s += fField(-9, 8, 3);
    s += fField(-9, 8, 3);
    s += fField(-9, 8, 3);
    s += iField(-9, 4);
    s += iField(-9, 4);
    s += fField(-9, 8, 3);
    s += fField(-9, 8, 3);
    s += fField(-9, 8, 3);
    s += fField(-9, 8, 3);
    s += fField(-9, 8, 3);
    s += fField(-9, 8, 3);
    return s;
  }

  /** ICLD = 18 或 19：CARD 2A FORMAT(3F8.0)，默认厚/高/消光取统计值 */
  function card2aCirrusDefault() {
    return fField(-9, 8, 3) + fField(-9, 8, 3) + fField(-9, 8, 3);
  }

  function optionalCard2aLine(p) {
    var c = Math.trunc(Number(p.icld));
    if (!isFinite(c) || c === 0) return null;
    if (c >= 1 && c <= 10) return card2aWaterAlternate();
    if (c === 18 || c === 19) return card2aCirrusDefault();
    return null;
  }

  /** 标准 CARD 3 FORMAT (6F10.0, I5, 5X, 2F10.0) */
  function card3Standard(p) {
    var s = '';
    s += fField(p.h1, 10, 3);
    s += fField(p.h2, 10, 3);
    s += fField(p.angle, 10, 3);
    s += fField(p.range_geom, 10, 3);
    s += fField(p.beta, 10, 3);
    s += fField(p.ro, 10, 3);
    s += iField(p.lenn, 5);
    s += '     ';
    s += fField(p.geom_len, 10, 3);
    s += fField(p.phi, 10, 3);
    return s;
  }

  /** IEMSCT=3 备用 CARD 3 FORMAT (3F10.0, I5, 5X, F10.0, I5, F10.0) */
  function card3TransmittedIrrad(p) {
    var s = '';
    s += fField(p.h1, 10, 3);
    s += fField(p.h2, 10, 3);
    s += fField(p.angle, 10, 3);
    s += iField(p.iday_i3, 5);
    s += '     ';
    s += fField(p.ro, 10, 3);
    s += iField(p.isourc_i3, 5);
    s += fField(p.anglem_i3, 10, 3);
    return s;
  }

  function card3a1(p) {
    return (
      iField(p.iparm, 5) +
      iField(p.iph, 5) +
      iField(p.iday_3a, 5) +
      iField(p.isourc_3a, 5)
    );
  }

  function card3a2(p) {
    var s = '';
    s += fField(p.parm1, 10, 4);
    s += fField(p.parm2, 10, 4);
    s += fField(p.parm3, 10, 4);
    s += fField(p.parm4, 10, 4);
    s += fField(p.time_utc, 10, 4);
    s += fField(p.psipo, 10, 4);
    s += fField(p.anglem_3a, 10, 4);
    s += fField(p.asym_g, 10, 4);
    return s;
  }

  /** CARD 4 FORMAT (4F10.0, 2A1, A8, A7, I3, F10.0) */
  function card4(p) {
    var s = '';
    s += fField(p.v1, 10, 4);
    s += fField(p.v2, 10, 4);
    s += fField(p.dv, 10, 4);
    s += fField(p.fwhm, 10, 4);
    s += a1(p.yflag);
    s += a1(p.xflag);
    s += aField(p.dlimit, 8);
    s += aField(p.flags, 7);
    s += iField(p.mlflx, 3);
    s += fField(p.vrfrac, 10, 4);
    return s;
  }

  function card5(p) {
    return iField(p.irpt, 5);
  }

  function generateTape5(p) {
    var lines = [];
    lines.push(card1(p));
    lines.push(card1a(p));
    if (lsunflTriggersCard1a1(p.lsunfl)) {
      lines.push(card1a1(p));
    }
    if (lbmnmTriggersCard1a2(p.lbmnm)) {
      lines.push(card1a2(p));
    }
    if (lfltnmTriggersCard1a3(p.lfltnm)) {
      lines.push(card1a3(p));
    }
    if (cdtdirTriggersCard1a4(p.cdtdir)) {
      lines.push(card1a4(p));
    }
    lines.push(card2(p));
    var c2a = optionalCard2aLine(p);
    if (c2a) {
      lines.push(c2a);
    }
    var ie = Number(p.iemsct);
    if (ie === 3) {
      lines.push(card3TransmittedIrrad(p));
    } else {
      lines.push(card3Standard(p));
    }
    if (ie === 2 || ie === 4) {
      lines.push(card3a1(p));
      lines.push(card3a2(p));
    }
    lines.push(card4(p));
    lines.push(card5(p));
    return lines.join('\n') + '\n';
  }

  function defaultParams() {
    return {
      modtrn: 'T',
      speed: ' ',
      binary: ' ',
      lymolc: ' ',
      model: 2,
      t_best: ' ',
      itype: 3,
      iemsct: 0,
      imult: 0,
      m1: 0,
      m2: 0,
      m3: 0,
      m4: 0,
      m5: 0,
      m6: 0,
      mdef: 0,
      i_rd2c: 0,
      noprnt: 0,
      tptemp: 0,
      surref: '',
      dis: ' ',
      disazm: ' ',
      disalb: ' ',
      nstr: 8,
      sfwhm: 0,
      co2mx: 0,
      h2ostr: '',
      o3str: '',
      c_prof: ' ',
      lsunfl: ' ',
      lbmnm: ' ',
      lfltnm: ' ',
      h2oaer: ' ',
      cdtdir: ' ',
      usrsun: '',
      bmname: '',
      filtnm: '',
      datdir: '',
      solcon: 0,
      cdastm: ' ',
      astmc: 0,
      astmx: 0,
      astmo: 0,
      aerrh: 0,
      nssalb: 0,
      aplus: '',
      ihaze: 1,
      cnovam: ' ',
      iseasn: 0,
      aruss: '',
      ivulcn: 0,
      icstl: 3,
      icld: 0,
      ivsa: 0,
      vis: 0,
      wss: 0,
      whh: 0,
      rainrt: 0,
      gndalt: 0,
      h1: 2,
      h2: 0,
      angle: 180,
      range_geom: 0,
      beta: 0,
      ro: 0,
      lenn: 0,
      geom_len: 0,
      phi: 0,
      iday_i3: 93,
      isourc_i3: 0,
      anglem_i3: 0,
      iparm: 2,
      iph: 2,
      iday_3a: 93,
      isourc_3a: 0,
      parm1: 0,
      parm2: 45,
      parm3: 0,
      parm4: 0,
      time_utc: 0,
      psipo: 0,
      anglem_3a: 0,
      asym_g: 0.65,
      v1: 400,
      v2: 2500,
      dv: 5,
      fwhm: 5,
      yflag: ' ',
      xflag: ' ',
      dlimit: '',
      flags: '',
      mlflx: 0,
      vrfrac: 0,
      irpt: 0,
    };
  }

  global.Tape5Gen = { defaultParams: defaultParams, generateTape5: generateTape5 };
})(typeof window !== 'undefined' ? window : globalThis);
