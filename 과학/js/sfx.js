// COSMOS 우주과학 - 효과음 (SFX)
// 소리 파일 없이 브라우저의 Web Audio로 직접 만들어요.
// 사용법: 클릭할 요소에 data-sfx="소리이름" 을 붙이면 클릭할 때 재생돼요.
//   예) <div class="planet-card" data-sfx="mercury">

var SFX = (function () {
  var ctx = null;
  var MASTER_VOLUME = 0.35;

  function getCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function output(ac) {
    var master = ac.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(ac.destination);
    return master;
  }

  // 슉— 하고 지나가는 바람 소리 (걸러낸 잡음)
  function whoosh(ac, dest, start, duration) {
    var length = Math.floor(ac.sampleRate * duration);
    var buffer = ac.createBuffer(1, length, ac.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    var noise = ac.createBufferSource();
    noise.buffer = buffer;

    var filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 4;
    filter.frequency.setValueAtTime(300, start);
    filter.frequency.exponentialRampToValueAtTime(4000, start + duration * 0.7);

    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.6, start + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    noise.connect(filter).connect(gain).connect(dest);
    noise.start(start);
    noise.stop(start + duration);
  }

  // 띠링 — 반짝이는 종소리 한 음
  function chime(ac, dest, freq, start, duration, volume) {
    var osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    var shimmer = ac.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2.01, start);

    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    var shimmerGain = ac.createGain();
    shimmerGain.gain.value = 0.3;

    osc.connect(gain);
    shimmer.connect(shimmerGain).connect(gain);
    gain.connect(dest);

    osc.start(start);
    shimmer.start(start);
    osc.stop(start + duration);
    shimmer.stop(start + duration);
  }

  // 우웅 — 아래에서 위로 올라가는 우주 신호음
  function sweep(ac, dest, from, to, start, duration, volume) {
    var osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + duration);

    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + duration * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain).connect(dest);
    osc.start(start);
    osc.stop(start + duration);
  }

  var sounds = {
    // 수성: 태양 곁을 가장 빠르게 도는 행성 → 빠르게 스쳐 가는 바람 + 반짝이는 음
    mercury: function (ac) {
      var dest = output(ac);
      var t = ac.currentTime + 0.02;
      whoosh(ac, dest, t, 0.45);
      sweep(ac, dest, 220, 880, t, 0.4, 0.25);
      [1318.5, 1568, 1975.5, 2637].forEach(function (f, i) {
        chime(ac, dest, f, t + 0.25 + i * 0.07, 0.6, 0.18);
      });
    }
  };

  function play(name) {
    var sound = sounds[name];
    if (!sound) return false;
    var ac = getCtx();
    if (!ac) return false;
    sound(ac);
    return true;
  }

  // data-sfx 가 붙은 요소를 클릭하면 재생
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-sfx]');
    if (el) play(el.dataset.sfx);
  });
  // 키보드(Enter/Space)로 카드를 열 때도 재생
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var el = e.target.closest && e.target.closest('[data-sfx]');
    if (el && el.tagName !== 'BUTTON' && el.tagName !== 'A') play(el.dataset.sfx);
  });

  return { play: play };
})();
