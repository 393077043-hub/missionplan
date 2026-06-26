(function () {
  'use strict';

  var $ = function (id) {
    return document.getElementById(id);
  };

  var TEXT_IDS = [
    'modtrn',
    'speed',
    'binary',
    'lymolc',
    't_best',
    'surref',
    'dis',
    'disazm',
    'disalb',
    'h2ostr',
    'o3str',
    'c_prof',
    'lsunfl',
    'lbmnm',
    'lfltnm',
    'h2oaer',
    'cdtdir',
    'cdastm',
    'cnovam',
    'aplus',
    'aruss',
    'yflag',
    'xflag',
    'dlimit',
    'flags',
  ];

  var NUM_IDS = [
    'model',
    'itype',
    'iemsct',
    'imult',
    'm1',
    'm2',
    'm3',
    'm4',
    'm5',
    'm6',
    'mdef',
    'i_rd2c',
    'noprnt',
    'tptemp',
    'nstr',
    'sfwhm',
    'co2mx',
    'solcon',
    'astmc',
    'astmx',
    'astmo',
    'aerrh',
    'nssalb',
    'ihaze',
    'iseasn',
    'ivulcn',
    'icstl',
    'icld',
    'ivsa',
    'vis',
    'wss',
    'whh',
    'rainrt',
    'gndalt',
    'h1',
    'h2',
    'angle',
    'range_geom',
    'beta',
    'ro',
    'lenn',
    'geom_len',
    'phi',
    'iday_i3',
    'isourc_i3',
    'anglem_i3',
    'iparm',
    'iph',
    'iday_3a',
    'isourc_3a',
    'parm1',
    'parm2',
    'parm3',
    'parm4',
    'time_utc',
    'psipo',
    'anglem_3a',
    'asym_g',
    'v1',
    'v2',
    'dv',
    'fwhm',
    'mlflx',
    'vrfrac',
    'irpt',
  ];

  function readParams() {
    var p = Tape5Gen.defaultParams();
    var i;
    for (i = 0; i < TEXT_IDS.length; i++) {
      var tid = TEXT_IDS[i];
      var el = $(tid);
      if (el) p[tid] = el.value;
    }
    for (i = 0; i < NUM_IDS.length; i++) {
      var nid = NUM_IDS[i];
      var nEl = $(nid);
      if (!nEl) continue;
      var raw = nEl.value;
      var x = parseFloat(raw);
      p[nid] = isFinite(x) ? x : 0;
    }
    return p;
  }

  function setVal(id, v) {
    var el = $(id);
    if (!el) return;
    if (el.type === 'checkbox') return;
    el.value = v === null || v === undefined ? '' : String(v);
  }

  function applyDefaults() {
    var d = Tape5Gen.defaultParams();
    var k;
    for (k in d) {
      if (!Object.prototype.hasOwnProperty.call(d, k)) continue;
      setVal(k, d[k]);
    }
  }

  function refreshPreview() {
    if ($('customTape5').checked) return;
    $('tape5').value = Tape5Gen.generateTape5(readParams());
  }

  function setTape5Readonly(readonly) {
    var ta = $('tape5');
    ta.readOnly = readonly;
    if (readonly) ta.classList.add('is-readonly');
    else ta.classList.remove('is-readonly');
  }

  function updatePanels() {
    var raw = $('iemsct') ? $('iemsct').value : '0';
    var ie = parseInt(raw, 10);
    if (!isFinite(ie)) ie = 0;
    $('fieldsetCard3I3').classList.toggle('hidden', ie !== 3);
    $('fieldsetCard3A').classList.toggle('hidden', ie !== 2 && ie !== 4);
  }

  function hookInputs() {
    function onChange() {
      updatePanels();
      if (!$('customTape5').checked) refreshPreview();
    }
    var i;
    for (i = 0; i < TEXT_IDS.length; i++) {
      var te = $(TEXT_IDS[i]);
      if (te) {
        te.addEventListener('input', onChange);
        te.addEventListener('change', onChange);
      }
    }
    for (i = 0; i < NUM_IDS.length; i++) {
      var ne = $(NUM_IDS[i]);
      if (ne) {
        ne.addEventListener('input', onChange);
        ne.addEventListener('change', onChange);
      }
    }
    $('customTape5').addEventListener('change', function () {
      var on = $('customTape5').checked;
      setTape5Readonly(!on);
      if (!on) refreshPreview();
    });
    $('btnRegen').addEventListener('click', function (e) {
      e.preventDefault();
      refreshPreview();
    });
    $('btnDownload').addEventListener('click', function () {
      var text = $('tape5').value.replace(/\s*$/, '');
      if (!text) {
        alert('tape5 内容为空。');
        return;
      }
      var blob = new Blob([text + '\n'], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'tape5';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  function presetBase() {
    applyDefaults();
  }

  function bindPreset(id, fn) {
    var b = $(id);
    if (b) b.addEventListener('click', fn);
  }

  bindPreset('presetTransNadir', function () {
    presetBase();
    setVal('itype', 3);
    setVal('iemsct', 0);
    setVal('imult', 0);
    setVal('model', 2);
    setVal('ihaze', 1);
    setVal('vis', 0);
    setVal('h1', 2);
    setVal('h2', 0);
    setVal('angle', 180);
    setVal('range_geom', 0);
    setVal('v1', 400);
    setVal('v2', 2500);
    setVal('dv', 5);
    setVal('fwhm', 5);
    updatePanels();
    refreshPreview();
  });

  bindPreset('presetThermal', function () {
    presetBase();
    setVal('itype', 3);
    setVal('iemsct', 1);
    setVal('imult', 0);
    setVal('h1', 2);
    setVal('angle', 180);
    setVal('tptemp', 288);
    setVal('surref', '0');
    updatePanels();
    refreshPreview();
  });

  bindPreset('presetSolarRad', function () {
    presetBase();
    setVal('itype', 3);
    setVal('iemsct', 2);
    setVal('imult', 0);
    setVal('h1', 2);
    setVal('angle', 180);
    setVal('iparm', 2);
    setVal('iph', 2);
    setVal('iday_3a', 93);
    setVal('parm1', 0);
    setVal('parm2', 45);
    setVal('asym_g', 0.65);
    updatePanels();
    refreshPreview();
  });

  bindPreset('presetSolarIrr', function () {
    presetBase();
    setVal('itype', 3);
    setVal('iemsct', 3);
    setVal('h1', 10);
    setVal('h2', 0);
    setVal('angle', 45);
    setVal('iday_i3', 93);
    setVal('isourc_i3', 0);
    setVal('anglem_i3', 0);
    updatePanels();
    refreshPreview();
  });

  bindPreset('presetHorizontal', function () {
    presetBase();
    setVal('itype', 1);
    setVal('iemsct', 0);
    setVal('model', 2);
    setVal('h1', 2);
    setVal('range_geom', 1);
    setVal('angle', 0);
    updatePanels();
    refreshPreview();
  });

  applyDefaults();
  hookInputs();
  setTape5Readonly(true);
  updatePanels();
  refreshPreview();
})();
