// COSMOS 우주과학 - 공통 스크립트

// ===== 문제: data/quiz.csv 에서 불러오기 =====
// CSV 열: set(문제 묶음), question(문제), answer(정답), explanation(설명)
// HTML의 <div class="quiz-list" data-quiz-set="묶음이름"> 자리에 문제를 채워 넣어요.

var QUIZ_CSV = 'data/quiz.csv';

// 쉼표·큰따옴표·줄바꿈이 들어간 칸도 읽을 수 있는 CSV 해석기
function parseCSV(text) {
  text = text.replace(/^\uFEFF/, '');
  var rows = [], row = [], cell = '', inQuotes = false;
  for (var i = 0; i < text.length; i++) {
    var ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { cell += ch; }
    } else if (ch === '"') { inQuotes = true; }
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else { cell += ch; }
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }

  var header = rows.shift().map(function (h) { return h.trim(); });
  return rows
    .filter(function (r) { return r.join('').trim() !== ''; })
    .map(function (r) {
      var obj = {};
      header.forEach(function (h, idx) { obj[h] = (r[idx] || '').trim(); });
      return obj;
    });
}

function makeQuiz(item, number) {
  var box = document.createElement('div');
  box.className = 'quiz';

  var num = document.createElement('span');
  num.className = 'num';
  num.textContent = 'Q' + number;

  var q = document.createElement('p');
  q.className = 'q';
  q.textContent = item.question;

  var btn = document.createElement('button');
  btn.className = 'reveal';
  btn.textContent = '정답 보기';

  var a = document.createElement('p');
  a.className = 'a';
  var strong = document.createElement('strong');
  strong.textContent = item.answer;
  a.appendChild(strong);
  if (item.explanation) a.appendChild(document.createTextNode(' — ' + item.explanation));

  box.append(num, q, btn, a);
  return box;
}

function loadQuizzes() {
  var lists = document.querySelectorAll('.quiz-list[data-quiz-set]');
  if (!lists.length) return;

  fetch(QUIZ_CSV)
    .then(function (res) {
      if (!res.ok) throw new Error(res.status);
      return res.text();
    })
    .then(function (text) {
      var all = parseCSV(text);
      lists.forEach(function (list) {
        var items = all.filter(function (it) { return it.set === list.dataset.quizSet; });
        list.innerHTML = '';
        if (!items.length) {
          list.innerHTML = '<p class="quiz-msg">아직 등록된 문제가 없어요.</p>';
          return;
        }
        if (list.dataset.quizMode === 'slide') {
          buildSlideQuiz(list, items);
        } else {
          items.forEach(function (it, i) { list.appendChild(makeQuiz(it, i + 1)); });
        }
      });
    })
    .catch(function () {
      lists.forEach(function (list) {
        list.innerHTML = '<p class="quiz-msg">문제를 불러오지 못했어요.<br>' +
          '파일을 바로 열면(file://) 브라우저가 CSV 읽기를 막아요. 로컬 서버로 열어 주세요.</p>';
      });
    });
}

loadQuizzes();

// 정답 보기 / 숨기기 (목록형 문제: 홈 사이드바)
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.quiz button.reveal');
  if (!btn || btn.closest('.slide-mode')) return;
  var quiz = btn.closest('.quiz');
  var open = quiz.classList.toggle('open');
  btn.textContent = open ? '정답 숨기기' : '정답 보기';
});

// ===== 슬라이드형 객관식 문제 (팝업 안) =====
// CSV의 answer(정답) + wrong1~3(오답)을 섞어 보기로 보여 주고,
// 마지막에 점수와 오답풀이(내가 고른 답이 틀린 이유 why1~3)를 보여 줘요.
function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function el(tag, className, text) {
  var node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// 받침이 있으면 '이에요', 없으면 '예요' (예: 화성이에요, 금성이에요, 8개예요)
function iEyo(word) {
  var code = word.charCodeAt(word.length - 1) - 0xAC00;
  var hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return hasBatchim ? '이에요' : '예요';
}

function choicesOf(item) {
  var list = [{ text: item.answer, correct: true }];
  [1, 2, 3].forEach(function (n) {
    if (item['wrong' + n]) list.push({ text: item['wrong' + n], why: item['why' + n] || '', correct: false });
  });
  return shuffle(list);
}

function buildSlideQuiz(list, items) {
  var total = items.length;
  var index = 0;
  var results = [];          // results[i] = { choice, correct }
  var orders = items.map(choicesOf);
  var showingResult = false;

  list.classList.add('slide-mode');
  var stage = el('div', 'quiz-stage');
  list.appendChild(stage);

  var nav = el('div', 'quiz-nav');
  var prevBtn = el('button', 'nav-prev', '← 이전');
  var nextBtn = el('button', 'nav-next', '다음 →');
  prevBtn.type = nextBtn.type = 'button';
  var progress = el('div', 'quiz-progress');
  var dotsBox = el('div', 'dots');
  var count = el('span', 'count');
  items.forEach(function () { dotsBox.appendChild(el('i')); });
  progress.append(dotsBox, count);
  nav.append(prevBtn, progress, nextBtn);
  list.after(nav);
  var dots = dotsBox.querySelectorAll('i');

  function feedbackFor(item, result) {
    var fb = el('div', 'feedback ' + (result.correct ? 'is-correct' : 'is-wrong'));
    var head = el('p', 'feedback-head');
    if (result.correct) {
      head.textContent = '⭕ 정답이에요!';
    } else {
      head.textContent = '❌ 아쉬워요. 정답은 ';
      head.appendChild(el('strong', null, item.answer));
      head.appendChild(document.createTextNode(iEyo(item.answer) + '.'));
    }
    fb.appendChild(head);
    if (item.explanation) fb.appendChild(el('p', 'feedback-text', item.explanation));
    if (!result.correct) fb.appendChild(el('p', 'feedback-hint', '틀린 이유는 마지막 오답풀이에서 볼 수 있어요.'));
    return fb;
  }

  function renderQuestion() {
    showingResult = false;
    var item = items[index];
    var result = results[index];
    stage.innerHTML = '';

    var box = el('div', 'quiz current');
    box.appendChild(el('span', 'num', 'Q' + (index + 1)));
    box.appendChild(el('p', 'q', item.question));

    var choices = orders[index];
    if (choices.length > 1) {
      var ul = el('div', 'choices');
      choices.forEach(function (c, i) {
        var b = el('button', 'choice');
        b.type = 'button';
        b.appendChild(el('span', 'choice-no', String(i + 1)));
        b.appendChild(el('span', 'choice-text', c.text));
        if (result) {
          b.disabled = true;
          if (c.correct) b.classList.add('correct');
          if (result.choice === c && !c.correct) b.classList.add('wrong');
        }
        b.addEventListener('click', function () { choose(c); });
        ul.appendChild(b);
      });
      box.appendChild(ul);
    } else {
      // 오답 보기가 없는 문제는 정답 보기 방식
      var reveal = el('button', 'reveal', result ? '정답 확인 완료' : '정답 보기');
      reveal.type = 'button';
      reveal.disabled = !!result;
      reveal.addEventListener('click', function () { choose(choices[0], true); });
      box.appendChild(reveal);
    }

    if (result) box.appendChild(feedbackFor(item, result));
    stage.appendChild(box);
    update();
  }

  function choose(choice, revealOnly) {
    if (results[index]) return;
    results[index] = { choice: choice, correct: choice.correct, reveal: !!revealOnly };
    renderQuestion();
    nextBtn.focus();
  }

  function renderResult() {
    showingResult = true;
    stage.innerHTML = '';
    var scored = results.filter(function (r) { return !r.reveal; });
    var right = scored.filter(function (r) { return r.correct; }).length;

    var box = el('div', 'quiz-result');
    box.appendChild(el('p', 'result-label', '결과'));
    var score = el('p', 'result-score');
    score.appendChild(el('strong', null, String(right)));
    score.appendChild(document.createTextNode(' / ' + scored.length));
    box.appendChild(score);

    var msg;
    if (right === scored.length) msg = '🌟 모두 맞혔어요! 우주 박사님이에요.';
    else if (right >= scored.length / 2) msg = '🚀 잘했어요! 틀린 문제를 다시 살펴봐요.';
    else msg = '🔭 괜찮아요. 오답풀이를 읽고 다시 도전해 봐요!';
    box.appendChild(el('p', 'result-msg', msg));

    var wrongs = [];
    results.forEach(function (r, i) { if (!r.correct && !r.reveal) wrongs.push(i); });

    if (wrongs.length) {
      box.appendChild(el('h3', 'review-title', '오답풀이'));
      wrongs.forEach(function (i) {
        var item = items[i], r = results[i];
        var card = el('div', 'review');
        card.appendChild(el('p', 'review-q', 'Q' + (i + 1) + '. ' + item.question));

        var mine = el('p', 'review-mine');
        mine.appendChild(el('span', 'tag tag-wrong', '내 답 ✗'));
        mine.appendChild(document.createTextNode(r.choice.text));
        card.appendChild(mine);
        if (r.choice.why) {
          var why = el('p', 'review-why');
          why.appendChild(el('span', 'tag tag-why', '틀린 이유'));
          why.appendChild(document.createTextNode(r.choice.why));
          card.appendChild(why);
        }

        var ans = el('p', 'review-answer');
        ans.appendChild(el('span', 'tag tag-right', '정답 ✓'));
        ans.appendChild(el('strong', null, item.answer));
        if (item.explanation) ans.appendChild(document.createTextNode(' — ' + item.explanation));
        card.appendChild(ans);
        box.appendChild(card);
      });
    }
    stage.appendChild(box);
    update();
    list.closest('.modal-box') && (list.closest('.modal-box').scrollTop = 0);
  }

  function update() {
    dots.forEach(function (d, i) {
      var r = results[i];
      d.className = '';
      if (r) d.classList.add(r.correct || r.reveal ? 'done' : 'missed');
      if (!showingResult && i === index) d.classList.add('current');
    });
    if (showingResult) {
      count.textContent = '결과';
      prevBtn.disabled = false;
      nextBtn.disabled = false;
      nextBtn.textContent = '다시 풀기 ↺';
      nextBtn.title = '';
      return;
    }
    count.textContent = (index + 1) + ' / ' + total;
    prevBtn.disabled = index === 0;
    var solved = !!results[index];
    nextBtn.disabled = !solved;
    nextBtn.textContent = index === total - 1 ? '결과 보기 →' : '다음 →';
    nextBtn.title = solved ? '' : '문제를 풀면 넘어갈 수 있어요';
  }

  function restart() {
    results = [];
    orders = items.map(choicesOf);
    index = 0;
    renderQuestion();
  }

  prevBtn.addEventListener('click', function () {
    if (showingResult) { index = total - 1; renderQuestion(); return; }
    if (index > 0) { index--; renderQuestion(); }
  });
  nextBtn.addEventListener('click', function () {
    if (nextBtn.disabled) return;
    if (showingResult) { restart(); return; }
    if (index === total - 1) { renderResult(); return; }
    index++;
    renderQuestion();
  });

  list.slider = {
    prev: function () { prevBtn.click(); },
    next: function () { nextBtn.click(); },
    pick: function (n) {
      if (showingResult) return;
      var btn = stage.querySelectorAll('.choice')[n];
      if (btn && !btn.disabled) btn.click();
    }
  };
  renderQuestion();
}

// 탭 전환 (태양계 페이지: 지구형 / 목성형 행성)
function showTab(name) {
  document.querySelectorAll('.tab').forEach(function (tab) {
    var on = tab.dataset.tab === name;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('.tab-panel').forEach(function (panel) {
    panel.classList.toggle('active', panel.id === name);
  });
}

document.querySelectorAll('.tab, .planet-dot[data-tab]').forEach(function (el) {
  el.addEventListener('click', function () {
    showTab(el.dataset.tab);
    if (el.classList.contains('planet-dot')) {
      document.querySelector('.tab-nav').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// 팝업 (모달) 열기 / 닫기
var lastFocus = null;

function openModal(id) {
  var modal = document.getElementById(id);
  if (!modal) return;
  lastFocus = document.activeElement;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-lock');
  modal.querySelector('.modal-close').focus();
}

function closeModal(modal) {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-lock');
  if (lastFocus) lastFocus.focus();
}

document.querySelectorAll('[data-modal-open]').forEach(function (el) {
  el.addEventListener('click', function (e) {
    e.preventDefault();
    openModal(el.dataset.modalOpen);
  });
  el.addEventListener('keydown', function (e) {
    if (el.tagName !== 'A' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openModal(el.dataset.modalOpen);
    }
  });
});

document.querySelectorAll('[data-modal-close]').forEach(function (el) {
  el.addEventListener('click', function () {
    closeModal(el.closest('.modal'));
  });
});

document.addEventListener('keydown', function (e) {
  var open = document.querySelector('.modal.open');
  if (!open) return;
  if (e.key === 'Escape') { closeModal(open); return; }

  // 팝업 안 슬라이드: 키보드 ← → 로 넘기기, 1~4로 보기 고르기
  var list = open.querySelector('.quiz-list.slide-mode');
  if (!list || !list.slider) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); list.slider.next(); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); list.slider.prev(); }
  // 숫자 1~4 키로 보기 고르기
  if (/^[1-4]$/.test(e.key)) list.slider.pick(Number(e.key) - 1);
});

// 태양계 3D: Three.js를 8초 안에 못 불러오면 안내 문구로 바꿔요
(function () {
  var loadingBox = document.querySelector('.space-loading');
  if (!loadingBox) return;
  setTimeout(function () {
    if (window.__space3dStarted) return;
    loadingBox.textContent = '3D 라이브러리(Three.js)를 불러오지 못했어요. 인터넷 연결을 확인하고, 홈페이지열기.command로 열어 주세요.';
  }, 8000);
})();
