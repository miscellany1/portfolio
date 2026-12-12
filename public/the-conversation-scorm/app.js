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
  function reactionTone(latestPick) { return toneFor(rapport(), latestPick); }
  function toneFor(r, latestPick) {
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

  // ---------- Debrief helpers ----------
  var esc = function (str) { var d = document.createElement("div"); d.textContent = str; return d.innerHTML; };
  var TONE_LABEL = { warm: "Warm", neutral: "Neutral", guarded: "Guarded" };

  // Rapport before decision i, using the learner's actual earlier picks.
  function rapportBefore(i) {
    var r = 0;
    for (var k = 0; k < i; k++) r += C.scoring.rapport[state.picks[C.decisions[k].id]] || 0;
    return r;
  }

  // Yuki's mood across the conversation, as a small line chart.
  function moodArc() {
    var pts = [{ label: "Start", r: 0, tone: "neutral" }];
    C.decisions.forEach(function (dp, i) {
      var pick = state.picks[dp.id];
      var r = rapportBefore(i) + C.scoring.rapport[pick];
      pts.push({ label: dp.short || "DP " + (i + 1), moment: dp.moment || dp.label, r: r, tone: toneFor(r, pick) });
    });
    var narrow = window.innerWidth < 560;
    var W = narrow ? 430 : 640, H = narrow ? 190 : 210, padL = narrow ? 90 : 84, padR = narrow ? 38 : 40, top = 18, bottom = 40, min = -4, max = 4;
    var x = function (i) { return padL + (i * (W - padL - padR)) / (pts.length - 1); };
    var y = function (r) { return top + ((max - r) * (H - top - bottom)) / (max - min); };
    var zone = function (from, to, cls, label) {
      var y1 = y(to), y2 = y(from);
      return '<rect class="zone ' + cls + '" x="' + padL + '" y="' + y1 + '" width="' + (W - padL - padR) + '" height="' + (y2 - y1) + '" />' +
        '<text class="zone-label" x="' + (padL - 12) + '" y="' + (y1 + y2) / 2 + '" text-anchor="end" dominant-baseline="middle">' + label + "</text>";
    };
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" class="arc-svg" aria-hidden="true">' +
      zone(0.5, max, "z-warm", "Warm") + zone(-0.5, 0.5, "z-neutral", "Neutral") + zone(min, -0.5, "z-guarded", "Guarded") +
      '<polyline class="arc-line" points="' + pts.map(function (p, i) { return x(i) + "," + y(p.r); }).join(" ") + '" />' +
      pts.map(function (p, i) {
        return '<circle class="arc-dot t-' + p.tone + '" cx="' + x(i) + '" cy="' + y(p.r) + '" r="' + (i === 0 ? 4 : 6.5) + '" />' +
          '<text class="arc-x" x="' + x(i) + '" y="' + (H - 12) + '" text-anchor="middle">' + esc(p.label) + "</text>";
      }).join("") + "</svg>";
    var desc = pts.slice(1).map(function (p) { return p.label + ": " + TONE_LABEL[p.tone]; }).join(", ");
    var end = pts[pts.length - 1];
    var low = pts.reduce(function (m, p) { return p.r < m.r ? p : m; }, pts[0]);
    var summary = end.tone === "warm"
      ? (low.r < 0 ? "You lost Yuki for a moment at " + low.moment + ", then won her back. She ended warm." : "You kept Yuki with you the whole way. She ended warm.")
      : end.tone === "neutral" ? "Yuki ended neutral: willing to go along, but not sure you're in her corner."
      : "Yuki ended guarded. Each rough moment made the next one harder to recover from.";
    return '<figure class="arc" role="img" aria-label="Yuki\'s mood by decision. ' + esc(desc) + '">' + svg +
      '<figcaption>' + esc(summary) + "</figcaption></figure>";
  }

  // "What if?" panel: Yuki's immediate reaction to each option, given the real conversation up to that point.
  function whatIf(i) {
    var dp = C.decisions[i];
    var before = rapportBefore(i);
    var actual = state.picks[dp.id];
    var rows = ["A", "B", "C"].map(function (key) {
      var tone = toneFor(before + C.scoring.rapport[key], key);
      var re = dp.reactions[tone];
      var sp = C.sprites[re.sprite];
      return '<li class="alt' + (key === actual ? " is-actual" : "") + '">' +
        '<img src="' + sp.src + '" alt="" class="alt-face" />' +
        '<div><p class="alt-meta"><span class="badge badge-' + key + '">' + (key === "A" ? "Strongest" : key === "B" ? "Partial" : "Weakest") + "</span>" +
        (key === actual ? '<span class="alt-yours">Your choice</span>' : "") + '<span class="alt-tone t-' + tone + '">' + TONE_LABEL[tone] + "</span></p>" +
        '<p class="alt-you">&ldquo;' + esc(dp.choices[key]) + "&rdquo;</p>" +
        '<p class="alt-yuki"><b>Yuki:</b> ' + esc(re.text) + "</p></div></li>";
    }).join("");
    return '<div class="whatif" id="whatif-' + i + '" hidden><p class="whatif-note">How Yuki would have reacted to each option at this moment, with everything before it unchanged.</p><ul>' + rows + "</ul></div>";
  }

  function builder() {
    var B = C.builder;
    var fields = B.fields.map(function (f) {
      return '<label class="bf"><span class="bf-label">' + esc(f.label) + '</span><span class="bf-prompt">' + esc(f.prompt) + "</span>" +
        '<textarea rows="2" data-field="' + f.key + '" placeholder="' + esc(f.placeholder) + '"></textarea>' +
        '<span class="bf-hint" data-hint="' + f.key + '" aria-live="polite"></span></label>';
    }).join("");
    return '<p class="section-label">Now plan a real one</p><div class="builder"><p class="builder-intro">' + esc(B.intro) + "</p>" +
      '<div class="bf-grid">' + fields + "</div>" +
      '<div class="preview"><p class="col-label">What you\'ll say</p><p class="preview-text" id="previewText">Start typing to see your feedback come together.</p>' +
      '<button type="button" class="btn btn-ghost" id="copyBtn" disabled>Copy</button></div></div>';
  }

  var JUDGMENT = /\b(always|never|lazy|rude|careless|unprofessional|disrespectful|attitude|sloppy|selfish|you'?re being|you are being|you'?re so|you are so)\b/i;
  function hintFor(key, v) {
    if (!v.trim()) return null;
    if (key === "situation") return /\b(yesterday|today|tonight|this|last|on|in|at|during|monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|afternoon|meeting|call|standup|review|session)\b/i.test(v)
      ? ["ok", "Anchored to a specific moment."] : ["tip", "Name a specific time or place, so it reads as one moment and not a pattern you're accusing them of."];
    if (key === "behavior") { var m = v.match(JUDGMENT); return m
      ? ["tip", "\u201C" + m[0] + "\u201D is a judgment, not a behavior. Describe what a camera would have caught."] : ["ok", "Observable behavior, no labels."]; }
    if (key === "impact") return v.trim().split(/\s+/).length >= 4
      ? ["ok", "Connects the behavior to a real effect."] : ["tip", "Say what actually happened as a result. That's what makes it matter."];
    if (key === "intent") return /\?|\b(i want|i'd like|i would like|i know|i care|i hope|help|can we|could we|how)\b/i.test(v)
      ? ["ok", "Opens a conversation instead of closing one."] : ["tip", "End with what you want for them or a question, so it lands as a conversation, not a verdict."];
    return null;
  }

  function wireBuilder() {
    var areas = els.debrief.querySelectorAll("textarea[data-field]");
    var preview = $("previewText");
    var copy = $("copyBtn");
    // Situation leads into the behavior with a comma; the rest are sentences.
    var joinParts = function (parts) {
      var out = "";
      parts.forEach(function (p) {
        var v = p.text;
        if (out) {
          if (/[.!?]$/.test(out)) v = v.charAt(0).toUpperCase() + v.slice(1);
          out += " ";
        }
        if (p.key === "situation" && !/[,.!?]$/.test(v)) v += ",";
        else if (p.key !== "situation" && !/[.!?]$/.test(v)) v += ".";
        out += v;
      });
      return out.charAt(0).toUpperCase() + out.slice(1);
    };
    var update = function () {
      var parts = [];
      areas.forEach(function (a) {
        var v = a.value.trim();
        if (v) parts.push({ key: a.dataset.field, text: v });
        var h = hintFor(a.dataset.field, a.value);
        var hintEl = els.debrief.querySelector('[data-hint="' + a.dataset.field + '"]');
        hintEl.className = "bf-hint" + (h ? " " + h[0] : "");
        hintEl.textContent = h ? h[1] : "";
      });
      preview.textContent = parts.length ? joinParts(parts) : "Start typing to see your feedback come together.";
      preview.classList.toggle("has-text", !!parts.length);
      copy.disabled = !parts.length;
    };
    areas.forEach(function (a) { a.addEventListener("input", update); });
    copy.addEventListener("click", function () {
      var text = preview.textContent;
      var done = function () { copy.textContent = "Copied"; setTimeout(function () { copy.textContent = "Copy"; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      else { var r = document.createRange(); r.selectNodeContents(preview); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    });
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

    var cards = C.decisions.map(function (dp, i) {
      var p = state.picks[dp.id];
      return '<article class="review-card"><h3><span>DP ' + (i + 1) + "</span>" + esc(dp.label) + "</h3>" +
        '<div><p class="col-label">Your choice</p><span class="badge badge-' + p + '">' + (p === "A" ? "Strongest" : p === "B" ? "Partial" : "Weakest") + "</span>" +
        '<p class="body">' + esc(dp.review[p]) + "</p></div>" +
        '<div><p class="col-label">Best response</p><span class="badge badge-A">Strongest</span><p class="body">' + esc(dp.best) + "</p></div>" +
        '<button type="button" class="whatif-btn" aria-expanded="false" aria-controls="whatif-' + i + '" data-whatif="' + i + '">What if I\'d said something else?</button>' +
        whatIf(i) + "</article>";
    }).join("");
    var sbi = C.sbi.map(function (x) { return "<div><b>" + esc(x.label) + "</b><span>" + esc(x.text) + "</span></div>"; }).join("");

    els.debrief.className = "screen debrief tone-" + t.tone;
    els.debrief.innerHTML =
      '<div class="debrief-inner"><header class="debrief-head"><p class="eyebrow">Debrief</p><h2 id="debriefHeading">' + esc(C.title) + "</h2>" +
      '<div class="ring" role="img" aria-label="Score ' + s + " out of " + C.scoring.max + '" style="--p:' + Math.round((s / C.scoring.max) * 100) + '"><span>' + s + "<small> / " + C.scoring.max + "</small></span></div>" +
      '<span class="tier">' + esc(t.label) + '</span><p class="tier-text">' + esc(t.text) + "</p></header>" +
      '<p class="section-label">How Yuki felt along the way</p>' + moodArc() +
      '<p class="section-label">Your choices</p><div class="review">' + cards + "</div>" +
      '<p class="section-label">The framework behind it: SBI+I</p><div class="sbi">' + sbi + "</div>" +
      builder() +
      '<div class="debrief-actions"><button type="button" class="btn btn-ghost" id="replayBtn">Play again</button></div></div>';
    show("debrief");
    els.debrief.querySelectorAll("[data-whatif]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = $("whatif-" + btn.dataset.whatif);
        var open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        btn.textContent = open ? "Hide the other options" : "What if I'd said something else?";
      });
    });
    wireBuilder();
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
    if (e.target && e.target.closest && e.target.closest("#muteBtn, textarea, input")) return;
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
  C.objectives.forEach(function (o) { var li = document.createElement("li"); li.textContent = o; $("objectiveList").appendChild(li); });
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
