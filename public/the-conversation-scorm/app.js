/*
 * The Conversation: scenario engine.
 * Turns the content in content.js into a linear sequence of "beats" and plays them.
 */
(function () {
  var C = window.CONVERSATION;
  var SCORM = window.SCORM;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var stage = $("stage");
  var els = {
    title: $("titleScreen"), dialogue: $("dialogue"), choices: $("choices"), coach: $("coach"), debrief: $("debrief"),
    nameplate: $("nameplate"), line: $("line"), lineSr: $("lineSr"), prompt: $("prompt"), choiceList: $("choiceList"),
    coachText: $("coachText"), progressLabel: $("progressLabel"), pips: $("pips"), music: $("music"), mute: $("muteBtn")
  };
  var sprites = [$("spriteA"), $("spriteB")];
  var activeSprite = 0;
  var currentSpriteKey = null;

  // ---------- Build the beat sequence from content ----------
  var beats = [];
  C.intro.forEach(function (text) { beats.push({ type: "line", speaker: null, text: text, sprite: null }); });
  C.decisions.forEach(function (dp, i) {
    dp.setup.forEach(function (l) { beats.push({ type: "line", speaker: l.speaker, text: l.text, sprite: dp.sprite, dp: i }); });
    beats.push({ type: "choice", dp: i });
    beats.push({ type: "reaction", dp: i });
    beats.push({ type: "coach", dp: i });
  });
  beats.push({ type: "end" });

  var state = { beat: 0, picks: {} };
  var typing = null;
  var choiceShownAt = 0;

  // ---------- Helpers ----------
  function score() {
    return Object.keys(state.picks).reduce(function (sum, k) { return sum + C.scoring.points[state.picks[k]]; }, 0);
  }

  function tier(s) {
    for (var i = 0; i < C.scoring.tiers.length; i++) if (s >= C.scoring.tiers[i].min) return C.scoring.tiers[i];
    return C.scoring.tiers[C.scoring.tiers.length - 1];
  }

  // Rapport accumulates across the whole conversation: one misstep can be recovered from,
  // but a pattern of poor choices keeps Yuki guarded.
  function rapport() {
    return Object.keys(state.picks).reduce(function (sum, k) { return sum + C.scoring.rapport[state.picks[k]]; }, 0);
  }

  // History sets how warm Yuki is, but the latest choice always counts:
  // a best answer never gets her coldest reaction, and a weak one never gets her warmest.
  function reactionTone(latestPick) {
    var r = rapport();
    var tone = r >= 1 ? "warm" : r === 0 ? "neutral" : "guarded";
    if (latestPick === "A" && tone === "guarded") return "neutral";
    if (latestPick === "C" && tone === "warm") return "neutral";
    return tone;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function show(panel) {
    ["title", "dialogue", "choices", "coach", "debrief"].forEach(function (k) {
      els[k].classList.toggle("is-on", k === panel);
    });
  }

  function setSprite(key) {
    if (key === currentSpriteKey) return;
    currentSpriteKey = key;
    var next = sprites[1 - activeSprite];
    var prev = sprites[activeSprite];
    prev.classList.remove("show");
    if (!key) return;
    var s = C.sprites[key];
    next.src = s.src;
    next.alt = s.alt;
    var reveal = function () { next.classList.add("show"); };
    if (next.complete) requestAnimationFrame(reveal); else next.onload = reveal;
    activeSprite = 1 - activeSprite;
  }

  function renderProgress(dpIndex) {
    var total = C.decisions.length;
    var done = Object.keys(state.picks).length;
    els.progressLabel.textContent = dpIndex == null ? "Intro" : "Decision " + (dpIndex + 1) + " of " + total;
    els.pips.innerHTML = "";
    for (var i = 0; i < total; i++) {
      var p = document.createElement("span");
      p.className = "pip" + (i < done ? " done" : i === dpIndex ? " now" : "");
      els.pips.appendChild(p);
    }
  }

  // ---------- Typewriter ----------
  function typeLine(text, onDone) {
    clearTimeout(typing && typing.timer);
    els.dialogue.classList.remove("ready");
    els.lineSr.textContent = text;
    if (reduceMotion) {
      els.line.textContent = text;
      typing = null;
      els.dialogue.classList.add("ready");
      if (onDone) onDone();
      return;
    }
    var i = 0;
    typing = { text: text, done: false, timer: null };
    els.line.textContent = "";
    (function tick() {
      if (!typing) return;
      i += text.charAt(i) === " " ? 2 : 1;
      els.line.textContent = text.slice(0, i);
      if (i >= text.length) {
        typing.done = true;
        els.dialogue.classList.add("ready");
        if (onDone) onDone();
        return;
      }
      var ch = text.charAt(i - 1);
      typing.timer = setTimeout(tick, /[.?!]/.test(ch) ? 180 : /[,;]/.test(ch) ? 90 : 18);
    })();
  }

  function finishTyping() {
    if (!typing || typing.done) return false;
    clearTimeout(typing.timer);
    els.line.textContent = typing.text;
    typing.done = true;
    els.dialogue.classList.add("ready");
    return true;
  }

  // ---------- Beat runner ----------
  function go(index) {
    state.beat = index;
    var b = beats[index];
    stage.classList.add("in-scenario");
    SCORM.save(state, "beat-" + index);
    renderProgress(b.dp);

    if (b.type === "line") {
      stage.dataset.screen = "line";
      // If rapport has gone negative, Yuki stays guarded going into the next decision.
      setSprite(b.dp != null && rapport() < 0 ? "guarded" : b.sprite);
      els.nameplate.textContent = b.speaker || "";
      els.dialogue.classList.toggle("narration", !b.speaker);
      show("dialogue");
      typeLine(b.text);
      els.dialogue.focus({ preventScroll: true });
    } else if (b.type === "choice") {
      stage.dataset.screen = "choice";
      renderChoices(C.decisions[b.dp]);
      show("choices");
    } else if (b.type === "reaction") {
      var dp = C.decisions[b.dp];
      var r = dp.reactions[reactionTone(state.picks[dp.id])];
      stage.dataset.screen = "line";
      setSprite(r.sprite);
      els.nameplate.textContent = C.character.name;
      els.dialogue.classList.remove("narration");
      show("dialogue");
      typeLine(r.text);
      els.dialogue.focus({ preventScroll: true });
    } else if (b.type === "coach") {
      stage.dataset.screen = "coach";
      els.coachText.textContent = C.decisions[b.dp].coaching;
      show("coach");
      setTimeout(function () { $("coachBtn").focus(); }, 50);
    } else if (b.type === "end") {
      finish();
    }
  }

  function next() {
    if (state.beat < beats.length - 1) go(state.beat + 1);
  }

  function renderChoices(dp) {
    els.prompt.textContent = dp.prompt;
    els.choiceList.innerHTML = "";
    els.choices.classList.remove("locked");
    shuffle(["A", "B", "C"]).forEach(function (key, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.style.setProperty("--i", i);
      btn.dataset.key = key;
      btn.innerHTML = '<span class="key" aria-hidden="true">' + (i + 1) + "</span><span></span>";
      btn.lastChild.textContent = dp.choices[key];
      btn.addEventListener("click", function () { pick(dp, key, btn); });
      els.choiceList.appendChild(btn);
    });
    choiceShownAt = Date.now();
    // Focus the group, not a button, so a stray Enter from the dialogue can't pick an answer.
    els.choiceList.tabIndex = -1;
    setTimeout(function () { els.choiceList.focus({ preventScroll: true }); }, 60);
  }

  function pick(dp, key, btn) {
    if (els.choices.classList.contains("locked")) return;
    if (Date.now() - choiceShownAt < 350) return; // ignore accidental double-taps
    els.choices.classList.add("locked");
    btn.classList.add("picked");
    state.picks[dp.id] = key;
    var outcome = key === "A" ? "correct" : key === "B" ? "neutral" : "wrong";
    SCORM.recordChoice(dp.id, key, "A", outcome, Date.now() - choiceShownAt);
    setTimeout(next, reduceMotion ? 0 : 550);
  }

  // ---------- Debrief ----------
  function finish() {
    var s = score();
    var t = tier(s);
    SCORM.complete(s);
    stage.dataset.screen = "debrief";
    stage.classList.remove("in-scenario");
    setSprite(null);
    fadeMusic(0.12);

    var esc = function (str) { var d = document.createElement("div"); d.textContent = str; return d.innerHTML; };
    var cards = C.decisions.map(function (dp, i) {
      var p = state.picks[dp.id];
      return '<article class="review-card"><h3><span>DP ' + (i + 1) + "</span>" + esc(dp.label) + "</h3>" +
        '<div><p class="col-label">Your choice</p><span class="badge badge-' + p + '">' + (p === "A" ? "Strongest" : p === "B" ? "Partial" : "Weakest") + "</span>" +
        '<p class="body">' + esc(dp.review[p]) + "</p></div>" +
        '<div><p class="col-label">Best response</p><span class="badge badge-A">Strongest</span><p class="body">' + esc(dp.best) + "</p></div></article>";
    }).join("");
    var sbi = C.sbi.map(function (x) { return "<div><b>" + esc(x.label) + "</b><span>" + esc(x.text) + "</span></div>"; }).join("");

    els.debrief.className = "screen debrief tone-" + t.tone;
    els.debrief.innerHTML =
      '<div class="debrief-inner"><header class="debrief-head"><p class="eyebrow">Debrief</p><h2 id="debriefHeading">' + esc(C.title) + "</h2>" +
      '<div class="ring" role="img" aria-label="Score ' + s + " out of " + C.scoring.max + '" style="--p:' + Math.round((s / C.scoring.max) * 100) + '"><span>' + s + "<small> / " + C.scoring.max + "</small></span></div>" +
      '<span class="tier">' + esc(t.label) + '</span><p class="tier-text">' + esc(t.text) + "</p></header>" +
      '<p class="section-label">Your choices</p><div class="review">' + cards + "</div>" +
      '<p class="section-label">The framework behind it: SBI+I</p><div class="sbi">' + sbi + "</div>" +
      '<div class="debrief-actions"><button type="button" class="btn btn-ghost" id="replayBtn">Play again</button></div></div>';
    show("debrief");
    els.debrief.scrollTop = 0;
    els.debrief.focus({ preventScroll: true });
    $("replayBtn").addEventListener("click", function () {
      state = { beat: 0, picks: {} };
      fadeMusic(0.35);
      go(0);
    });
  }

  // ---------- Music ----------
  var muted = false;
  function fadeMusic(target) {
    var m = els.music;
    var step = function () {
      var d = target - m.volume;
      if (Math.abs(d) < 0.02) { m.volume = target; return; }
      m.volume = Math.max(0, Math.min(1, m.volume + d * 0.15));
      requestAnimationFrame(step);
    };
    step();
  }
  function startMusic() {
    if (muted) return;
    els.music.volume = 0;
    var p = els.music.play();
    if (p && p.catch) p.catch(function () {});
    fadeMusic(0.35);
  }
  els.mute.addEventListener("click", function () {
    muted = !muted;
    els.mute.setAttribute("aria-pressed", String(muted));
    els.mute.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
    if (muted) els.music.pause(); else startMusic();
  });

  // ---------- Input ----------
  function advance() {
    if (els.dialogue.classList.contains("is-on")) {
      if (!finishTyping()) next();
    } else if (els.coach.classList.contains("is-on")) {
      next();
    }
  }
  els.dialogue.addEventListener("click", advance);
  $("coachBtn").addEventListener("click", next);
  document.addEventListener("keydown", function (e) {
    if (e.target && e.target.closest && e.target.closest("#muteBtn")) return;
    if (els.title.classList.contains("is-on") && e.key === "Enter") { e.preventDefault(); $("startBtn").click(); return; }
    if ((e.key === "Enter" || e.key === " ") && !(e.target.closest && e.target.closest(".choice, .btn, #choiceList"))) { e.preventDefault(); advance(); }
    if (els.choices.classList.contains("is-on") && /^[1-3]$/.test(e.key)) {
      var b = els.choiceList.children[Number(e.key) - 1];
      if (b) b.click();
    }
  });

  // ---------- Boot ----------
  $("titleHeading").textContent = C.title;
  $("subtitle").textContent = C.subtitle;
  els.dialogue.tabIndex = -1;
  SCORM.start();
  var saved = SCORM.resumeData();
  if (saved && typeof saved.beat === "number" && saved.beat > 0 && saved.beat < beats.length - 1) {
    $("resumeBtn").hidden = false;
    $("resumeBtn").addEventListener("click", function () {
      state = { beat: saved.beat, picks: saved.picks || {} };
      startMusic();
      // A saved choice beat that was already answered resumes at its reaction.
      go(state.beat);
    });
  }
  $("startBtn").addEventListener("click", function () {
    state = { beat: 0, picks: {} };
    startMusic();
    go(0);
  });
  show("title");
  stage.dataset.screen = "title";
})();
