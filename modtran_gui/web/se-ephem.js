/**
 * 简化太阳位置（地平坐标），供 SE 式「日期+时间→PARM2 天顶角」近似使用。
 * 非 OKTAL 官方代码；高精度场景请用专业历表。
 */
(function (global) {
  'use strict';

  var D2R = Math.PI / 180;
  var R2D = 180 / Math.PI;

  function dayOfYear(y, m, d) {
    var t = Date.UTC(y, m - 1, d);
    var y0 = Date.UTC(y, 0, 0);
    return Math.round((t - y0) / 86400000);
  }

  /** 儒略日（UTC） */
  function julianDay(y, m, d, hourUtc) {
    var h = hourUtc || 0;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 + h / 24;
  }

  /**
   * @returns {{ zenithDeg: number, azimuthDeg: number }}
   * azimuthDeg：自北顺时针（气象/MODTRAN 常用约定近似）
   */
  function solarZenithAzimuth(latDeg, lonDeg, y, m, d, utcHours) {
    var jd = julianDay(y, m, d, utcHours);
    var n = jd - 2451545;
    var L = (280.46 + 0.9856474 * n) % 360;
    var g = (357.528 + 0.9856003 * n) % 360;
    var gr = g * D2R;
    var lambda =
      L +
      1.915 * Math.sin(gr) +
      0.02 * Math.sin(2 * gr);
    var epsilon = 23.439 - 0.0000004 * n;
    var lr = lambda * D2R;
    var er = epsilon * D2R;
    var sinDec = Math.sin(er) * Math.sin(lr);
    var dec = Math.asin(sinDec);
    var cosDec = Math.cos(dec);
    var ra = Math.atan2(Math.cos(er) * Math.sin(lr), Math.cos(lr));
    var gmst = (18.697374558 + 24.06570982441908 * n) % 24;
    if (gmst < 0) gmst += 24;
    var lmst = gmst + lonDeg / 15;
    if (lmst < 0) lmst += 24;
    if (lmst >= 24) lmst -= 24;
    var ha = (lmst - ra * R2D / 15) * 15 * D2R;
    var lat = latDeg * D2R;
    var cosz = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha);
    cosz = Math.max(-1, Math.min(1, cosz));
    var zenith = Math.acos(cosz) * R2D;
    var az = Math.atan2(-Math.sin(ha) * Math.cos(dec), Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(ha));
    var azDeg = (az * R2D + 360) % 360;
    return { zenithDeg: zenith, azimuthDeg: azDeg };
  }

  global.SeEphem = {
    dayOfYear: dayOfYear,
    julianDay: julianDay,
    solarZenithAzimuth: solarZenithAzimuth,
  };
})(typeof window !== 'undefined' ? window : globalThis);
