(function () {
  'use strict';

  function $(id) {
    return document.getElementById(id);
  }

  function todayISO() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function parseDateParts(iso) {
    var a = (iso || '').split('-');
    if (a.length < 3) return { y: 2020, m: 6, d: 15 };
    return { y: parseInt(a[0], 10), m: parseInt(a[1], 10), d: parseInt(a[2], 10) };
  }

  function localTimeToUtcHours(timeStr, tzh) {
    var p = (timeStr || '12:00').split(':');
    var h = parseInt(p[0], 10) || 0;
    var mn = parseInt(p[1], 10) || 0;
    var local = h + mn / 60;
    return local - (Number(tzh) || 0);
  }

  function fracYearPath(deltaCm, year) {
    var y = year || 2009;
    var d = String(deltaCm);
    if (d === '0.1') return 'DATA/p1_' + y;
    if (d === '1') return 'DATA/01_' + y;
    if (d === '5') return 'DATA/05_' + y;
    if (d === '15') return 'DATA/15_' + y;
    return 'DATA/01_' + y;
  }

  function waveCmFromUm(wlMinUm, wlMaxUm) {
    var lo = Math.min(wlMinUm, wlMaxUm);
    var hi = Math.max(wlMinUm, wlMaxUm);
    if (lo <= 0) lo = 0.3;
    var v1 = 10000 / hi;
    var v2 = 10000 / lo;
    if (v1 > v2) {
      var t = v1;
      v1 = v2;
      v2 = t;
    }
    return { v1: v1, v2: v2 };
  }

  function wrap180(x) {
    x = ((((x + 180) % 360) + 360) % 360) - 180;
    return x;
  }

  function buildParams() {
    var p = Tape5Gen.defaultParams();
    var mode = $('se_comp_mode').value;
    var dm = parseDateParts($('se_date').value || todayISO());
    var utcH = localTimeToUtcHours($('se_local_time').value, $('se_tzh').value);
    if (!isFinite(utcH)) utcH = 12;

    var model = parseInt($('se_model').value, 10);
    var lat = parseFloat($('se_lat').value);
    var lon = parseFloat($('se_lon').value);
    if (!isFinite(lat)) lat = 0;
    if (!isFinite(lon)) lon = 0;

    p.modtrn = $('se_modtrn').value || 'T';
    p.speed = $('se_speed').value || ' ';
    p.model = model;
    p.itype = parseInt($('se_itype').value, 10) || 2;
    p.m1 = p.m2 = p.m3 = p.m4 = p.m5 = p.m6 = 0;
    p.mdef = 0;
    p.i_rd2c = 0;
    p.lymolc = ' ';
    p.binary = ' ';
    p.t_best = ' ';

    if (mode === 'trans') {
      p.iemsct = 0;
      p.imult = 0;
      p.noprnt = 1;
      p.yflag = 'T';
    } else if (mode === 'rad') {
      p.iemsct = 2;
      p.imult = 1;
      p.noprnt = 0;
      p.yflag = 'R';
    } else {
      p.iemsct = 3;
      p.imult = 0;
      p.noprnt = 1;
      p.yflag = 'R';
    }

    var tg = parseFloat($('se_tground_c').value);
    if (!isFinite(tg)) tg = 15;
    if (mode === 'trans' || mode === 'irr') {
      p.tptemp = 0;
    } else {
      p.tptemp = tg + 273.15;
    }
    var em = parseFloat($('se_emiss').value);
    if (!isFinite(em)) em = 0.95;
    var alb = Math.max(0, Math.min(1, 1 - em));
    p.surref = alb.toFixed(3).slice(0, 7);

    p.dis = 'F';
    p.disazm = 'F';
    p.disalb = 'F';
    p.nstr = 0;
    p.sfwhm = 0;
    p.co2mx = parseFloat($('se_co2').value) || 365;
    p.h2ostr = '';
    p.o3str = '';
    p.c_prof = ' ';
    p.lsunfl = 'F';
    p.lbmnm = 'T';
    p.lfltnm = 'F';
    p.h2oaer = 'F';
    p.cdtdir = 'T';
    p.solcon = 0;
    p.cdastm = ' ';
    p.astmc = 0;
    p.astmx = 0;
    p.astmo = 0;
    p.aerrh = 0;
    p.nssalb = 0;

    var year = parseInt($('se_band_year').value, 10) || 2009;
    var dcm = $('se_delta_cm').value;
    p.bmname = ($('se_bmname').value || '').trim() || fracYearPath(dcm, year);
    p.datdir = ($('se_datdir').value || '').trim();
    if (!p.datdir) {
      p.cdtdir = ' ';
    }

    p.ihaze = parseInt($('se_haze').value, 10);
    p.icld = parseInt($('se_cloud').value, 10);
    p.ivulcn = parseInt($('se_ivulcn').value, 10);
    p.icstl = parseInt($('se_icstl').value, 10) || 3;
    p.iseasn = 0;
    p.ivsa = 0;
    p.vis = parseFloat($('se_vis').value);
    if (!isFinite(p.vis)) p.vis = 0;
    p.wss = parseFloat($('se_wss').value) || 0;
    p.whh = parseFloat($('se_whh').value) || 0;
    p.rainrt = parseFloat($('se_rainrt').value) || 0;
    var gnm = parseFloat($('se_gndalt_m').value) || 0;
    p.gndalt = gnm / 1000;

    p.h1 = parseFloat($('se_h1').value);
    p.h2 = parseFloat($('se_h2').value);
    p.range_geom = parseFloat($('se_range').value) || 0;
    p.beta = 0;
    p.ro = 0;
    p.lenn = 0;
    p.geom_len = 0;
    p.phi = 0;

    var elev = parseFloat($('se_elev').value);
    if (!isFinite(elev)) elev = 60;
    p.angle = 90 - elev;

    var wv = waveCmFromUm(parseFloat($('se_wl1').value), parseFloat($('se_wl2').value));
    p.v1 = wv.v1;
    p.v2 = wv.v2;
    p.dv = parseFloat($('se_dv').value) || 5;
    if ($('se_fwhm_auto').checked) {
      p.fwhm = 2 * p.dv;
      $('se_fwhm').value = String(p.fwhm);
    } else {
      p.fwhm = parseFloat($('se_fwhm').value) || 2 * p.dv;
    }

    p.xflag = 'M';
    p.flags = flagsWavenumber();

    p.iparm = 2;
    p.iph = 2;
    p.iday_3a = SeEphem.dayOfYear(dm.y, dm.m, dm.d);
    p.isourc_3a = 0;
    p.parm3 = 0;
    p.parm4 = 0;
    p.time_utc = 0;
    p.psipo = 0;
    p.anglem_3a = 0;
    p.asym_g = 0.65;

    if (mode === 'rad' && $('se_use_ephem') && $('se_use_ephem').checked) {
      var sun = SeEphem.solarZenithAzimuth(lat, lon, dm.y, dm.m, dm.d, utcH);
      p.parm2 = sun.zenithDeg;
      var losAz = 0;
      p.parm1 = wrap180(sun.azimuthDeg - losAz);
    } else if (mode === 'rad') {
      p.parm1 = parseFloat($('se_parm1').value);
      if (!isFinite(p.parm1)) p.parm1 = 0;
      p.parm2 = parseFloat($('se_parm2').value);
      if (!isFinite(p.parm2)) p.parm2 = 45;
    }

    p.iday_i3 = SeEphem.dayOfYear(dm.y, dm.m, dm.d);
    p.isourc_i3 = 0;
    p.anglem_i3 = 0;

    p.irpt = 0;
    p.mlflx = 0;
    p.vrfrac = 0;
    p.dlimit = '';

    return p;
  }

  function flagsWavenumber() {
    return 'W'.padEnd(7, ' ');
  }

  function refresh() {
    $('se_tape5').value = Tape5Gen.generateTape5(buildParams());
  }

  function tabsInit() {
    var btns = document.querySelectorAll('#seTabBtns button');
    var panels = document.querySelectorAll('.se-panel');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-tab');
        btns.forEach(function (x) {
          x.classList.toggle('active', x === b);
        });
        panels.forEach(function (p) {
          p.classList.toggle('active', p.id === 'tab-' + id);
        });
      });
    });
  }

  function init() {
    if (!$('se_date')) return;
    $('se_date').value = todayISO();
    tabsInit();
    $('se_btn_gen').addEventListener('click', refresh);
    var seBtnRun = $('se_btn_run');
    var seProg = $('se_prog');
    var seProgText = $('se_prog_text');
    var seLog = $('se_log');
    var runTimer = null;
    var runningJobId = null;

    function setLog(lines) {
      if (!seLog) return;
      if (!lines) lines = [];
      seLog.value = lines.join('\n');
    }

    function setProgress(pct) {
      if (seProg) seProg.value = pct;
      if (seProgText) seProgText.textContent = String(pct) + '%';
    }

    function appendTail(status) {
      if (!seLog) return;
      var stdout = (status && status.stdout) ? status.stdout : [];
      var stderr = (status && status.stderr) ? status.stderr : [];
      var exitCode = status ? status.exitCode : null;
      var lines = [];
      if (stdout.length) {
        lines.push('--- stdout (tail) ---');
        lines.push(stdout.join('\n'));
      }
      if (stderr.length) {
        lines.push('--- stderr (tail) ---');
        lines.push(stderr.join('\n'));
      }
      if (!stdout.length && !stderr.length && !status.running) {
        lines.push('已结束，但 stdout/stderr 尾部为空。');
      }
      if (!status.running && exitCode !== undefined && exitCode !== null) {
        lines.push('--- status ---');
        lines.push('exitCode=' + exitCode);
      }
      setLog(lines);
    }

    function pollStatus(jobId) {
      if (runTimer) clearInterval(runTimer);
      runTimer = setInterval(function () {
        fetch('/api/status/' + jobId, { method: 'GET' })
          .then(function (r) { return r.json(); })
          .then(function (st) {
            if (st.error) {
              setProgress(0);
              appendTail({ running: false, exitCode: null, stdout: [], stderr: [st.error] });
              clearInterval(runTimer);
              runTimer = null;
              if (seBtnRun) seBtnRun.disabled = false;
              runningJobId = null;
              return;
            }
            setProgress(st.progress || 0);
            appendTail(st);
            if (!st.running) {
              clearInterval(runTimer);
              runTimer = null;
              if (seBtnRun) seBtnRun.disabled = false;
              runningJobId = null;
            }
          })
          .catch(function (e) {
            setLog(['轮询失败：' + e]);
          });
      }, 900);
    }

    if (seBtnRun) {
      seBtnRun.addEventListener('click', function () {
        if (runningJobId) return;
        var workDirEl = $('se_workdir');
        var workDir = workDirEl ? String(workDirEl.value || '').trim() : '';
        var tape5Text = $('se_tape5').value || '';
        if (!tape5Text.trim()) {
          alert('tape5 内容为空，请先点“按 SE 公式重写”。');
          return;
        }
        if (!workDir) {
          alert('工作目录不能为空（用于生成 tape5/tape6/tape7）。');
          return;
        }

        if (seBtnRun) seBtnRun.disabled = true;
        if (seProg) setProgress(1);
        setLog(['正在提交计算任务...']);

        fetch('/api/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            workDir: workDir,
            tape5Text: tape5Text
          })
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res.error) {
              if (seBtnRun) seBtnRun.disabled = false;
              runningJobId = null;
              setProgress(0);
              setLog([res.error]);
              return;
            }
            runningJobId = res.jobId;
            setLog(['任务已创建：' + runningJobId + '\n开始轮询进度...']);
            pollStatus(runningJobId);
          })
          .catch(function (e) {
            if (seBtnRun) seBtnRun.disabled = false;
            runningJobId = null;
            setProgress(0);
            setLog(['提交失败：' + e]);
          });
      });
    }

    $('se_fwhm_auto').addEventListener('change', function () {
      $('se_fwhm').readOnly = $('se_fwhm_auto').checked;
      if ($('se_fwhm_auto').checked) {
        var dv = parseFloat($('se_dv').value) || 5;
        $('se_fwhm').value = String(2 * dv);
      }
    });
    $('se_dv').addEventListener('change', function () {
      if ($('se_fwhm_auto').checked) {
        var dv = parseFloat($('se_dv').value) || 5;
        $('se_fwhm').value = String(2 * dv);
      }
    });
    var scrollPanel = document.querySelector('.panel-scroll');
    if (scrollPanel) {
      scrollPanel.addEventListener('input', refresh);
      scrollPanel.addEventListener('change', refresh);
    }
    $('se_dl').addEventListener('click', function () {
      var text = $('se_tape5').value.replace(/\s*$/, '');
      if (!text) return;
      var blob = new Blob([text + '\n'], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'tape5';
      a.click();
      URL.revokeObjectURL(a.href);
    });
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
