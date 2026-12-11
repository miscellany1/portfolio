/*
 * MindMaze engine. Renders content.js room by room and reports to SCORM.
 * Scoring: 12 graded steps (spot + name in six rooms). A step counts only
 * if the first answer is right; retries are allowed and feed back, but don't score.
 */
(function () {
  var M = window.MAZE;
  var S = window.SCORM;
  var stage = document.getElementById("stage");
  var mapEl = document.getElementById("map");
  var countEl = document.getElementById("insightCount");
  var GRADED = M.rooms.length * 2;
  var LETTERS = "abcd";

  var state;
  var shown = 0; // timestamp the current question appeared, for SCORM latency

  function fresh() {
    return {
      room: 0,          // 0..rooms.length-1, then rooms.length = reflection, rooms.length+1 = debrief
      step: "scene",    // spot | name | insight (graded rooms), pick | insight (reflection)
      first: {},        // roomId -> { spot: bool, name: bool }
      wrong: {},        // roomId -> { spot: [idx], name: [idx] }
      order: {},        // roomId -> { spot: [idx...], name: [idx...] } shuffled per play
      solved: {},       // "roomId:step" -> true once answered correctly
      reflection: null,
      started: true
    };
  }

  function shuffle(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = n - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }

  function points() {
    var p = 0;
    Object.keys(state.first).forEach(function (id) {
      if (state.first[id].spot) p++;
      if (state.first[id].name) p++;
    });
    return p;
  }
  function pct() { return Math.round((points() / GRADED) * 100); }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  function save() {
    S.save(state, "room-" + state.room + "-" + state.step);
  }

  /* Header map */
  function renderMap() {
    mapEl.innerHTML = "";
    var rooms = M.rooms.concat([M.reflection]);
    rooms.forEach(function (r, i) {
      var li = el("li", "", "<span>" + r.rune + "</span>");
      var done = i < state.room || (i === state.room && state.step === "insight");
      if (done) li.classList.add("done");
      if (i === state.room && !done) li.classList.add("current");
      li.setAttribute("aria-label", "Room " + r.rune + ", " + r.place + (done ? ", complete" : i === state.room ? ", current" : ""));
      mapEl.appendChild(li);
    });
    var answered = Object.keys(state.first).reduce(function (n, id) {
      return n + (state.first[id].spot != null ? 1 : 0) + (state.first[id].name != null ? 1 : 0);
    }, 0);
    countEl.textContent = answered ? "Insight " + points() + " / " + GRADED : "";
  }

  function focusStage() {
    stage.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* Title screen */
  function renderTitle(resumable) {
    stage.innerHTML = "";
    var c = el("section", "card");
    c.appendChild(el("p", "eyebrow", "A cognitive bias adventure"));
    c.appendChild(el("h1", "", esc(M.title)));
    M.intro.forEach(function (p, i) { c.appendChild(el("p", i === 0 ? "lede" : "", esc(p))); });
    var ob = el("div", "objectives");
    ob.appendChild(el("h3", "", "By the end of the maze you'll be able to"));
    var ul = el("ul");
    M.objectives.forEach(function (o) { ul.appendChild(el("li", "", esc(o))); });
    ob.appendChild(ul);
    c.appendChild(ob);
    var act = el("div", "actions");
    if (resumable) {
      var r = el("button", "btn", "Resume the Maze");
      r.type = "button";
      r.onclick = function () { state = resumable; go(); };
      act.appendChild(r);
    }
    var b = el("button", "btn" + (resumable ? " ghost" : ""), resumable ? "Start Over" : "Enter the Maze");
    b.type = "button";
    b.onclick = function () { state = fresh(); go(); };
    act.appendChild(b);
    c.appendChild(act);
    stage.appendChild(c);
    mapEl.innerHTML = "";
    countEl.textContent = "";
    // Don't steal focus (and scroll the host page) when embedded in a portfolio iframe.
    if (window.self === window.top) act.firstChild.focus({ preventScroll: true });
  }

  function sceneBlock(room) {
    var wrap = el("div", "scene");
    room.scene.forEach(function (s) {
      if (typeof s === "string") wrap.appendChild(el("p", "", esc(s)));
      else wrap.appendChild(el("p", "line", "<b>" + esc(s.who) + "</b>" + esc(s.line)));
    });
    return wrap;
  }

  /* Graded room */
  function renderRoom() {
    var room = M.rooms[state.room];
    if (!state.order[room.id]) {
      state.order[room.id] = { spot: shuffle(room.spot.options.length), name: shuffle(room.name.options.length) };
    }
    if (!state.first[room.id]) state.first[room.id] = {};
    if (!state.wrong[room.id]) state.wrong[room.id] = { spot: [], name: [] };
    if (state.step === "scene") state.step = "spot";
    if (state.step === "insight") return renderInsight(room, false);

    stage.innerHTML = "";
    var c = el("section", "card");
    c.appendChild(el("p", "eyebrow", "Room " + room.rune + " &middot; " + esc(room.place)));
    c.appendChild(sceneBlock(room));

    // Spot step (always shown; locked once answered correctly)
    c.appendChild(question(room, "spot"));
    if (state.step === "name") c.appendChild(question(room, "name"));
    stage.appendChild(c);
    renderMap();
    save();
  }

  function question(room, step) {
    var q = room[step];
    var box = el("div", "question");
    box.appendChild(el("p", "step-label", step === "spot" ? "Step 1 of 2 &middot; <em>Spot it</em>" : "Step 2 of 2 &middot; <em>Name it</em>"));
    box.appendChild(el("p", "prompt", esc(q.prompt)));
    var list = el("ul", "choices");
    list.setAttribute("role", "list");
    var solved = isSolved(room, step);
    var wrongs = state.wrong[room.id][step];
    var fb = el("div", "feedback");
    fb.setAttribute("aria-live", "polite");

    state.order[room.id][step].forEach(function (orig, pos) {
      var opt = q.options[orig];
      var li = el("li");
      var btn = el("button", "choice" + (step === "name" ? " names" : ""), '<span class="key" aria-hidden="true">' + (pos + 1) + "</span><span>" + esc(opt.text) + "</span>");
      btn.type = "button";
      btn.dataset.key = String(pos + 1);
      if (wrongs.indexOf(orig) !== -1) { btn.classList.add("wrong"); btn.disabled = true; btn.setAttribute("aria-label", opt.text + " (incorrect)"); }
      if (solved && opt.correct) { btn.classList.add("right"); btn.setAttribute("aria-label", opt.text + " (correct)"); }
      if (solved) btn.disabled = true;
      btn.onclick = function () { answer(room, step, orig, fb); };
      li.appendChild(btn);
      list.appendChild(li);
    });
    box.appendChild(list);

    if (solved) {
      var right = q.options.filter(function (o) { return o.correct; })[0];
      setFeedback(fb, "good", "Correct", right.feedback);
    }
    box.appendChild(fb);

    if (solved && ((step === "spot" && state.step === "spot") || step === "name")) {
      var act = el("div", "actions");
      var b = el("button", "btn", step === "spot" ? "Name the Bias" : "Claim the Insight");
      b.type = "button";
      b.dataset.continue = "1";
      b.onclick = function () {
        state.step = step === "spot" ? "name" : "insight";
        if (step === "spot") { renderRoom(); var qs = stage.querySelectorAll(".question"); var last = qs[qs.length - 1]; last.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" }); focusFirstChoice(last); shown = Date.now(); }
        else { renderRoom(); focusStage(); }
      };
      act.appendChild(b);
      box.appendChild(act);
    }
    return box;
  }

  function reduce() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function focusFirstChoice(scope) {
    var b = scope.querySelector(".choice:not(:disabled)");
    if (b) b.focus({ preventScroll: true });
  }

  function isSolved(room, step) {
    return !!(state.solved && state.solved[room.id + ":" + step]);
  }

  function setFeedback(fb, kind, verdict, text) {
    fb.className = "feedback " + kind;
    fb.innerHTML = '<span class="verdict">' + esc(verdict) + "</span>" + esc(text);
  }

  function answer(room, step, orig, fb) {
    var q = room[step];
    var opt = q.options[orig];
    var correctIdx = q.options.findIndex(function (o) { return o.correct; });
    var firstAttempt = state.first[room.id][step] == null;

    if (firstAttempt) {
      state.first[room.id][step] = !!opt.correct;
      S.recordChoice(room.id + "-" + step, LETTERS[orig], LETTERS[correctIdx], opt.correct ? "correct" : "wrong", Date.now() - (shown || Date.now()));
      S.setScore(pct());
    }

    if (opt.correct) {
      state.solved[room.id + ":" + step] = true;
      renderRoom();
      var qs = stage.querySelectorAll(".question");
      var target = step === "spot" ? qs[0] : qs[qs.length - 1];
      var btn = target.querySelector("[data-continue]");
      if (btn) btn.focus({ preventScroll: true });
      var f = target.querySelector(".feedback");
      if (f) f.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "nearest" });
    } else {
      state.wrong[room.id][step].push(orig);
      renderRoom();
      var qs2 = stage.querySelectorAll(".question");
      var target2 = step === "spot" ? qs2[0] : qs2[qs2.length - 1];
      var f2 = target2.querySelector(".feedback");
      setFeedback(f2, "bad", "Not quite. Try again.", opt.feedback);
      focusFirstChoice(target2);
      f2.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "nearest" });
    }
    save();
  }

  /* Insight card after each room */
  function renderInsight(room, isReflection) {
    stage.innerHTML = "";
    var c = el("section", "card insight");
    c.appendChild(el("span", "rune-big", room.rune));
    c.appendChild(el("p", "eyebrow", "Insight claimed &middot; Room " + room.rune));
    c.appendChild(el("h2", "", isReflection ? "Cognitive dissonance" : esc(M.biases[state.room])));
    if (!isReflection) {
      var f = state.first[room.id];
      var tags = el("div", "firsttry");
      tags.appendChild(el("span", "tag " + (f.spot ? "yes" : "no"), f.spot ? "Spotted first try" : "Spotted on a retry"));
      tags.appendChild(el("span", "tag " + (f.name ? "yes" : "no"), f.name ? "Named first try" : "Named on a retry"));
      c.appendChild(tags);
    }
    var dl = el("dl");
    [["What it is", room.insight.definition], [isReflection ? "Why it matters" : "The tell", room.insight.tell], ["At work", room.insight.atWork]].forEach(function (pair) {
      dl.appendChild(el("dt", "", pair[0]));
      dl.appendChild(el("dd", "", esc(pair[1])));
    });
    c.appendChild(dl);
    var act = el("div", "actions");
    var last = isReflection;
    var b = el("button", "btn", last ? "Leave the Maze" : state.room === M.rooms.length - 1 ? "To the Final Room" : "Next Room");
    b.type = "button";
    b.dataset.continue = "1";
    b.onclick = function () {
      state.room++;
      state.step = "scene";
      go();
    };
    act.appendChild(b);
    c.appendChild(act);
    stage.appendChild(c);
    renderMap();
    save();
    b.focus({ preventScroll: true });
  }

  /* Reflection room (ungraded) */
  function renderReflection() {
    var room = M.reflection;
    if (state.step === "insight") return renderInsight(room, true);
    stage.innerHTML = "";
    var c = el("section", "card");
    c.appendChild(el("p", "eyebrow", "Room " + room.rune + " &middot; " + esc(room.place)));
    c.appendChild(sceneBlock(room));
    var box = el("div", "question");
    box.appendChild(el("p", "step-label", "<em>Reflect</em>"));
    box.appendChild(el("p", "prompt", esc(room.prompt)));
    var list = el("ul", "choices");
    var fb = el("div", "feedback");
    fb.setAttribute("aria-live", "polite");
    room.options.forEach(function (o, i) {
      var li = el("li");
      var btn = el("button", "choice", '<span class="key" aria-hidden="true">' + (i + 1) + "</span><span>" + esc(o.text) + "</span>");
      btn.type = "button";
      btn.dataset.key = String(i + 1);
      if (state.reflection != null) {
        btn.disabled = true;
        if (state.reflection === i) btn.classList.add("right");
      }
      btn.onclick = function () { state.reflection = i; renderReflection(); var c2 = stage.querySelector("[data-continue]"); if (c2) c2.focus({ preventScroll: true }); };
      li.appendChild(btn);
      list.appendChild(li);
    });
    box.appendChild(list);
    if (state.reflection != null) {
      setFeedback(fb, "neutral", "Noted", room.options[state.reflection].response);
    }
    box.appendChild(fb);
    if (state.reflection != null) {
      var act = el("div", "actions");
      var b = el("button", "btn", "Claim the Insight");
      b.type = "button";
      b.dataset.continue = "1";
      b.onclick = function () { state.step = "insight"; renderReflection(); focusStage(); };
      act.appendChild(b);
      box.appendChild(act);
    }
    c.appendChild(box);
    stage.appendChild(c);
    renderMap();
    save();
  }

  /* Debrief */
  function renderDebrief() {
    var p = points();
    var spotted = 0, named = 0;
    M.rooms.forEach(function (r) { if (state.first[r.id].spot) spotted++; if (state.first[r.id].name) named++; });
    var tier = M.tiers.filter(function (t) { return p >= t.min; })[0];
    S.complete(pct(), false);

    stage.innerHTML = "";
    var c = el("section", "card");
    c.appendChild(el("p", "eyebrow", "You emerge from the maze"));
    c.appendChild(el("h1", "", esc(tier.title)));
    c.appendChild(el("p", "", esc(tier.text)));
    var row = el("div", "score-row");
    [[pct() + "%", "Insight"], [spotted + "/6", "Spotted first try"], [named + "/6", "Named first try"]].forEach(function (s) {
      row.appendChild(el("div", "score", "<b>" + s[0] + "</b><span>" + s[1] + "</span>"));
    });
    c.appendChild(row);
    stage.appendChild(c);

    var g = el("section", "card");
    g.appendChild(el("p", "eyebrow", "Field guide"));
    g.appendChild(el("h2", "", "Take these with you"));
    var ul = el("ul", "guide");
    M.rooms.forEach(function (r, i) {
      var f = state.first[r.id];
      var review = !f.spot || !f.name;
      var li = el("li", review ? "review" : "");
      var head = el("div", "head");
      head.appendChild(el("h3", "", esc(M.biases[i])));
      head.appendChild(el("span", "tag " + (review ? "no" : "yes"), review ? "Review" : "Nailed it"));
      li.appendChild(head);
      li.appendChild(el("p", "", '<span class="label">Tell</span>' + esc(r.insight.tell)));
      li.appendChild(el("p", "", '<span class="label">At work</span>' + esc(r.insight.atWork)));
      ul.appendChild(li);
    });
    g.appendChild(ul);
    var act = el("div", "actions");
    var b = el("button", "btn", "Walk the Maze Again");
    b.type = "button";
    b.onclick = function () { state = fresh(); go(); };
    act.appendChild(b);
    g.appendChild(act);
    stage.appendChild(g);

    mapEl.querySelectorAll("li").forEach(function (li) { li.className = "done"; });
    countEl.textContent = "Insight " + p + " / " + GRADED;
    focusStage();
  }

  function go() {
    if (state.room < M.rooms.length) {
      renderRoom();
      focusStage();
      shown = Date.now();
    } else if (state.room === M.rooms.length) {
      renderReflection();
      focusStage();
    } else {
      renderMap();
      renderDebrief();
    }
  }

  /* Keyboard: 1-4 pick the visible unanswered choice, Enter continues */
  var lastKey = 0;
  document.addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (Date.now() - lastKey < 300) return;
    if (/^[1-4]$/.test(e.key)) {
      var qs = stage.querySelectorAll(".question");
      var scope = qs[qs.length - 1];
      if (!scope) return;
      var btn = scope.querySelector('.choice[data-key="' + e.key + '"]:not(:disabled)');
      if (btn) { lastKey = Date.now(); e.preventDefault(); btn.click(); }
    } else if (e.key === "Enter" && document.activeElement === stage) {
      var cont = stage.querySelector("[data-continue]");
      if (cont) { lastKey = Date.now(); e.preventDefault(); cont.click(); }
    }
  });

  /* Boot */
  S.maxScore = 100;
  S.start();
  var saved = S.resumeData();
  state = fresh();
  if (saved && saved.started && saved.room <= M.rooms.length) renderTitle(saved);
  else renderTitle(null);
})();
