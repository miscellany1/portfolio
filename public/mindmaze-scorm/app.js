/*
 * MindMaze engine. Renders content.js and reports to SCORM.
 *
 * Structure: a skill tree of three branches (two rooms each), a capstone that
 * unlocks when all six rooms are cleared, then an ungraded reflection.
 * Every graded room and the capstone are "units": a list of steps, each a
 * multiple-choice question. Only the first answer to a step scores; retries
 * are free and give feedback.
 */
(function () {
  var M = window.MAZE;
  var S = window.SCORM;
  var stage = document.getElementById("stage");
  var mapBtn = document.getElementById("mapBtn");
  var countEl = document.getElementById("insightCount");
  var LETTERS = "abcd";

  /* ---------- Units ---------- */
  var units = {};
  M.rooms.forEach(function (r, i) {
    units[r.id] = {
      id: r.id, rune: r.rune, place: r.place, scene: r.scene, insight: r.insight,
      title: M.biases[i],
      steps: [
        { key: "spot", label: "Step 1 of 2 &middot; <em>Spot it</em>", prompt: r.spot.prompt, options: r.spot.options, cta: "Name the Bias" },
        { key: "name", label: "Step 2 of 2 &middot; <em>Name it</em>", prompt: r.name.prompt, options: r.name.options, names: true }
      ]
    };
  });
  var C = M.capstone;
  units[C.id] = {
    id: C.id, rune: C.rune, place: C.place, intro: C.intro, insight: C.insight,
    title: "Telling them apart", capstone: true,
    steps: C.items.map(function (it, i) {
      return {
        key: "m" + i, label: "Mirror " + (i + 1) + " of " + C.items.length, scene: it.scene,
        prompt: it.prompt, options: it.options, names: true, cta: "Next Mirror"
      };
    })
  };
  var ROOM_IDS = M.rooms.map(function (r) { return r.id; });
  var GRADED = Object.keys(units).reduce(function (n, id) { return n + units[id].steps.length; }, 0);

  // Parent of each room in the tree (null for branch roots).
  var parentOf = {};
  M.tree.forEach(function (b) {
    b.rooms.forEach(function (id, i) { parentOf[id] = i === 0 ? null : b.rooms[i - 1]; });
  });

  var state;
  var shown = 0; // when the current question appeared, for SCORM latency

  function fresh() {
    return {
      at: "map",     // "map" | unit id | "reflection" | "debrief"
      step: 0,       // index into the current unit's steps, or "insight"
      progress: {},  // unitId -> furthest step index reached
      first: {},     // unitId -> { stepKey: bool } first-attempt correctness
      wrong: {},     // unitId -> { stepKey: [optionIdx] }
      solved: {},    // "unitId:stepKey" -> true
      order: {},     // unitId -> { stepKey: [optionIdx...] } shuffled per play
      done: {},      // unitId -> true once the insight is claimed
      reflection: null,
      reflectionDone: false,
      started: true
    };
  }

  /* ---------- Helpers ---------- */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function shuffle(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = n - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)); var t = a[j]; a[j] = a[k]; a[k] = t; }
    return a;
  }
  function reduce() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function points() {
    var p = 0;
    Object.keys(state.first).forEach(function (id) {
      Object.keys(state.first[id]).forEach(function (k) { if (state.first[id][k]) p++; });
    });
    return p;
  }
  function answered() {
    return Object.keys(state.first).reduce(function (n, id) { return n + Object.keys(state.first[id]).length; }, 0);
  }
  function pct() { return Math.round((points() / GRADED) * 100); }
  function save() { S.save(state, state.at + "-" + state.step); }
  function focusStage() { stage.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  function embedded() { return window.self !== window.top; }

  /* ---------- Tree logic ---------- */
  function allRoomsDone() { return ROOM_IDS.every(function (id) { return state.done[id]; }); }
  function unlocked(id) {
    if (id === C.id) return allRoomsDone();
    if (id === "reflection") return !!state.done[C.id];
    var p = parentOf[id];
    return p == null || !!state.done[p];
  }
  function mastered(id) {
    var f = state.first[id] || {};
    return !!state.done[id] && units[id].steps.every(function (s) { return f[s.key] === true; });
  }
  function nodeState(id) {
    if (id === "reflection") return state.reflectionDone ? "done" : unlocked(id) ? "open" : "locked";
    if (mastered(id)) return "mastered";
    if (state.done[id]) return "done";
    return unlocked(id) ? "open" : "locked";
  }
  function lockHint(id) {
    if (id === C.id) {
      var left = ROOM_IDS.filter(function (r) { return !state.done[r]; }).length;
      return "Clear " + left + " more room" + (left === 1 ? "" : "s") + " to open";
    }
    if (id === "reflection") return "Clear the Hall of Mirrors to open";
    return "Clear " + units[parentOf[id]].title + " to open";
  }
  // What becomes available because `id` was just cleared.
  function newlyUnlocked(id) {
    var out = [];
    ROOM_IDS.forEach(function (r) { if (parentOf[r] === id) out.push(units[r].title); });
    if (ROOM_IDS.indexOf(id) !== -1 && allRoomsDone()) out.push(C.place);
    if (id === C.id) out.push(M.reflection.place);
    return out;
  }

  /* ---------- Header ---------- */
  function renderHeader() {
    mapBtn.hidden = !(state && state.at !== "map" && state.at !== "debrief");
    countEl.textContent = state && answered() ? "Insight " + points() + " / " + GRADED : "";
  }
  mapBtn.onclick = function () { state.at = "map"; go(); };

  /* ---------- Title ---------- */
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
    mapBtn.hidden = true;
    countEl.textContent = "";
    // Don't steal focus (and scroll the host page) when embedded in a portfolio iframe.
    if (!embedded()) act.firstChild.focus({ preventScroll: true });
  }

  /* ---------- Map (skill tree) ---------- */
  var LOCK = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  function node(id, rune, title, sub) {
    var st = nodeState(id);
    var b = el("button", "node " + st);
    b.type = "button";
    var badge = { mastered: "Mastered", done: "Cleared", open: "Open", locked: "Locked" }[st];
    b.innerHTML =
      '<span class="node-rune" aria-hidden="true"><span>' + (st === "locked" ? LOCK : rune) + "</span></span>" +
      '<span class="node-text"><span class="node-title">' + esc(title) + "</span>" +
      '<span class="node-sub">' + esc(st === "locked" ? lockHint(id) : sub) + "</span></span>" +
      '<span class="node-badge">' + badge + "</span>";
    b.setAttribute("aria-label", title + ", " + badge + (st === "locked" ? ". " + lockHint(id) : ""));
    if (st === "locked") b.disabled = true;
    b.onclick = function () {
      if (id === "reflection") { state.at = "reflection"; state.step = state.reflectionDone ? "insight" : 0; }
      else { state.at = id; state.step = state.done[id] ? "insight" : (state.progress[id] || 0); }
      go();
    };
    return b;
  }

  function renderMap() {
    stage.innerHTML = "";
    var c = el("section", "card map-card");
    c.appendChild(el("p", "eyebrow", "The maze map"));
    c.appendChild(el("h2", "", "Choose your path"));
    var cleared = ROOM_IDS.filter(function (id) { return state.done[id]; }).length;
    c.appendChild(el("p", "map-lede", cleared === 0
      ? "Three branches, two rooms each. Start anywhere. Clearing a room opens the next one on its branch."
      : cleared < ROOM_IDS.length
        ? cleared + " of 6 rooms cleared. A solid gold diamond means you got both steps right on the first try."
        : state.done[C.id] ? "The Hall of Mirrors is behind you. One room left." : "All six rooms cleared. The Hall of Mirrors is open."));

    var tree = el("div", "tree");
    M.tree.forEach(function (br) {
      var col = el("div", "branch");
      col.appendChild(el("h3", "branch-name", esc(br.name)));
      col.appendChild(el("p", "branch-blurb", esc(br.blurb)));
      br.rooms.forEach(function (id, i) {
        if (i > 0) col.appendChild(el("span", "edge" + (state.done[br.rooms[i - 1]] ? " lit" : ""), ""));
        col.appendChild(node(id, units[id].rune, units[id].title, units[id].place));
      });
      col.appendChild(el("span", "edge to-cap" + (state.done[br.rooms[br.rooms.length - 1]] ? " lit" : ""), ""));
      tree.appendChild(col);
    });
    c.appendChild(tree);

    var cap = el("div", "capstone-row");
    cap.appendChild(node(C.id, C.rune, C.place, "Tell the look-alikes apart"));
    cap.appendChild(el("span", "edge" + (state.done[C.id] ? " lit" : ""), ""));
    cap.appendChild(node("reflection", M.reflection.rune, M.reflection.place, "A final reflection"));
    c.appendChild(cap);

    stage.appendChild(c);
    renderHeader();
    save();
  }

  /* ---------- Graded units ---------- */
  function sceneBlock(lines, cls) {
    var wrap = el("div", cls || "scene");
    lines.forEach(function (s) {
      if (typeof s === "string") wrap.appendChild(el("p", "", esc(s)));
      else wrap.appendChild(el("p", "line", "<b>" + esc(s.who) + "</b>" + esc(s.line)));
    });
    return wrap;
  }

  function prepare(u) {
    if (!state.order[u.id]) {
      state.order[u.id] = {};
      u.steps.forEach(function (s) { state.order[u.id][s.key] = shuffle(s.options.length); });
    }
    if (!state.first[u.id]) state.first[u.id] = {};
    if (!state.wrong[u.id]) { state.wrong[u.id] = {}; u.steps.forEach(function (s) { state.wrong[u.id][s.key] = []; }); }
  }

  function renderUnit() {
    var u = units[state.at];
    prepare(u);
    if (state.step === "insight") return renderInsight(u);
    state.progress[u.id] = Math.max(state.progress[u.id] || 0, state.step);

    stage.innerHTML = "";
    var c = el("section", "card");
    c.appendChild(el("p", "eyebrow", (u.capstone ? "Capstone" : "Room " + u.rune) + " &middot; " + esc(u.place)));
    if (u.scene) c.appendChild(sceneBlock(u.scene));
    if (u.intro) c.appendChild(el("p", "lede", esc(u.intro)));
    // Room steps stack under one scene; capstone mirrors replace each other.
    var from = u.capstone ? state.step : 0;
    for (var i = from; i <= state.step; i++) c.appendChild(question(u, i));
    stage.appendChild(c);
    renderHeader();
    save();
  }

  function question(u, i) {
    var s = u.steps[i];
    var box = el("div", "question");
    box.appendChild(el("p", "step-label", s.label));
    if (s.scene) box.appendChild(sceneBlock(s.scene, "scene mirror"));
    box.appendChild(el("p", "prompt", esc(s.prompt)));
    var list = el("ul", "choices");
    var solved = !!state.solved[u.id + ":" + s.key];
    var wrongs = state.wrong[u.id][s.key];
    var fb = el("div", "feedback");
    fb.setAttribute("aria-live", "polite");

    state.order[u.id][s.key].forEach(function (orig, pos) {
      var opt = s.options[orig];
      var li = el("li");
      var btn = el("button", "choice" + (s.names ? " names" : ""), '<span class="key" aria-hidden="true">' + (pos + 1) + "</span><span>" + esc(opt.text) + "</span>");
      btn.type = "button";
      btn.dataset.key = String(pos + 1);
      if (wrongs.indexOf(orig) !== -1) { btn.classList.add("wrong"); btn.disabled = true; btn.setAttribute("aria-label", opt.text + " (incorrect)"); }
      if (solved && opt.correct) { btn.classList.add("right"); btn.setAttribute("aria-label", opt.text + " (correct)"); }
      if (solved) btn.disabled = true;
      btn.onclick = function () { answer(u, i, orig); };
      li.appendChild(btn);
      list.appendChild(li);
    });
    box.appendChild(list);
    if (solved) {
      var right = s.options.filter(function (o) { return o.correct; })[0];
      setFeedback(fb, "good", "Correct", right.feedback);
    }
    box.appendChild(fb);

    if (solved && i === state.step) {
      var act = el("div", "actions");
      var last = i === u.steps.length - 1;
      var b = el("button", "btn", last ? "Claim the Insight" : s.cta);
      b.type = "button";
      b.dataset.continue = "1";
      b.onclick = function () {
        if (last) { state.step = "insight"; renderUnit(); focusStage(); return; }
        state.step = i + 1;
        renderUnit();
        var qs = stage.querySelectorAll(".question");
        var q = qs[qs.length - 1];
        if (u.capstone) focusStage();
        else q.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" });
        var first = q.querySelector(".choice:not(:disabled)");
        if (first) first.focus({ preventScroll: true });
        shown = Date.now();
      };
      act.appendChild(b);
      box.appendChild(act);
    }
    return box;
  }

  function setFeedback(fb, kind, verdict, text) {
    fb.className = "feedback " + kind;
    fb.innerHTML = '<span class="verdict">' + esc(verdict) + "</span>" + esc(text);
  }

  function answer(u, i, orig) {
    var s = u.steps[i];
    var opt = s.options[orig];
    var correctIdx = s.options.findIndex(function (o) { return o.correct; });
    if (state.first[u.id][s.key] == null) {
      state.first[u.id][s.key] = !!opt.correct;
      S.recordChoice(u.id + "-" + s.key, LETTERS[orig], LETTERS[correctIdx], opt.correct ? "correct" : "wrong", Date.now() - (shown || Date.now()));
      S.setScore(pct());
    }
    if (opt.correct) state.solved[u.id + ":" + s.key] = true;
    else state.wrong[u.id][s.key].push(orig);
    renderUnit();

    var qs = stage.querySelectorAll(".question");
    var q = qs[qs.length - 1];
    var f = q.querySelector(".feedback");
    if (opt.correct) {
      var cont = q.querySelector("[data-continue]");
      if (cont) cont.focus({ preventScroll: true });
    } else {
      setFeedback(f, "bad", "Not quite. Try again.", opt.feedback);
      var nxt = q.querySelector(".choice:not(:disabled)");
      if (nxt) nxt.focus({ preventScroll: true });
    }
    f.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "nearest" });
    save();
  }

  /* ---------- Insight cards ---------- */
  function insightCard(rune, place, title, insight, tellLabel) {
    var c = el("section", "card insight");
    c.appendChild(el("span", "rune-big", rune));
    c.appendChild(el("p", "eyebrow", "Insight claimed &middot; " + esc(place)));
    c.appendChild(el("h2", "", esc(title)));
    return c;
  }
  function insightList(c, insight, tellLabel) {
    var dl = el("dl");
    [["What it is", insight.definition], [tellLabel, insight.tell], ["At work", insight.atWork]].forEach(function (pair) {
      dl.appendChild(el("dt", "", pair[0]));
      dl.appendChild(el("dd", "", esc(pair[1])));
    });
    c.appendChild(dl);
  }

  function renderInsight(u) {
    var firstClaim = !state.done[u.id];
    state.done[u.id] = true;
    stage.innerHTML = "";
    var c = insightCard(u.rune, u.place, u.title);
    var f = state.first[u.id];
    var tags = el("div", "firsttry");
    if (u.capstone) {
      var n = u.steps.filter(function (s) { return f[s.key]; }).length;
      tags.appendChild(el("span", "tag " + (n === u.steps.length ? "gold" : "no"), n + " of " + u.steps.length + " mirrors first try"));
    } else {
      tags.appendChild(el("span", "tag " + (f.spot ? "yes" : "no"), f.spot ? "Spotted first try" : "Spotted on a retry"));
      tags.appendChild(el("span", "tag " + (f.name ? "yes" : "no"), f.name ? "Named first try" : "Named on a retry"));
      if (mastered(u.id)) tags.appendChild(el("span", "tag gold", "Room mastered"));
    }
    c.appendChild(tags);
    insightList(c, u.insight, "The tell");
    var unlocks = newlyUnlocked(u.id);
    if (firstClaim && unlocks.length) {
      c.appendChild(el("p", "unlock", '<span class="verdict">Unlocked</span>' + unlocks.map(esc).join(" &middot; ")));
    }
    var act = el("div", "actions");
    var b = el("button", "btn", "Return to the Map");
    b.type = "button";
    b.dataset.continue = "1";
    b.onclick = function () { state.at = "map"; go(); };
    act.appendChild(b);
    c.appendChild(act);
    stage.appendChild(c);
    renderHeader();
    save();
    b.focus({ preventScroll: true });
  }

  /* ---------- Reflection (ungraded) ---------- */
  function renderReflection() {
    var room = M.reflection;
    stage.innerHTML = "";
    if (state.step === "insight") {
      state.reflectionDone = true;
      var ic = insightCard(room.rune, room.place, "Cognitive dissonance");
      insightList(ic, room.insight, "Why it matters");
      var act = el("div", "actions");
      var b = el("button", "btn", "Leave the Maze");
      b.type = "button";
      b.dataset.continue = "1";
      b.onclick = function () { state.at = "debrief"; go(); };
      act.appendChild(b);
      ic.appendChild(act);
      stage.appendChild(ic);
      renderHeader();
      save();
      b.focus({ preventScroll: true });
      return;
    }
    var c = el("section", "card");
    c.appendChild(el("p", "eyebrow", "Room " + room.rune + " &middot; " + esc(room.place)));
    c.appendChild(sceneBlock(room.scene));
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
      if (state.reflection != null) { btn.disabled = true; if (state.reflection === i) btn.classList.add("right"); }
      btn.onclick = function () {
        state.reflection = i;
        renderReflection();
        var c2 = stage.querySelector("[data-continue]");
        if (c2) c2.focus({ preventScroll: true });
      };
      li.appendChild(btn);
      list.appendChild(li);
    });
    box.appendChild(list);
    if (state.reflection != null) setFeedback(fb, "neutral", "Noted", room.options[state.reflection].response);
    box.appendChild(fb);
    if (state.reflection != null) {
      var a2 = el("div", "actions");
      var b2 = el("button", "btn", "Claim the Insight");
      b2.type = "button";
      b2.dataset.continue = "1";
      b2.onclick = function () { state.step = "insight"; renderReflection(); focusStage(); };
      a2.appendChild(b2);
      box.appendChild(a2);
    }
    c.appendChild(box);
    stage.appendChild(c);
    renderHeader();
    save();
  }

  /* ---------- Debrief ---------- */
  function renderDebrief() {
    var p = points();
    var spotted = 0, named = 0;
    ROOM_IDS.forEach(function (id) { if (state.first[id].spot) spotted++; if (state.first[id].name) named++; });
    var cf = state.first[C.id] || {};
    var mirrors = units[C.id].steps.filter(function (s) { return cf[s.key]; }).length;
    var tier = M.tiers.filter(function (t) { return p >= t.min; })[0];
    S.complete(pct(), false);

    stage.innerHTML = "";
    var c = el("section", "card");
    c.appendChild(el("p", "eyebrow", "You emerge from the maze"));
    c.appendChild(el("h1", "", esc(tier.title)));
    c.appendChild(el("p", "", esc(tier.text)));
    var row = el("div", "score-row");
    [[pct() + "%", "Insight"], [spotted + "/6", "Spotted first try"], [named + "/6", "Named first try"], [mirrors + "/" + C.items.length, "Mirrors first try"]].forEach(function (s) {
      row.appendChild(el("div", "score", "<b>" + s[0] + "</b><span>" + s[1] + "</span>"));
    });
    c.appendChild(row);
    stage.appendChild(c);

    var g = el("section", "card");
    g.appendChild(el("p", "eyebrow", "Field guide"));
    g.appendChild(el("h2", "", "Take these with you"));
    var ul = el("ul", "guide");
    M.rooms.forEach(function (r, i) {
      var review = !mastered(r.id);
      var li = el("li", review ? "review" : "");
      var head = el("div", "head");
      head.appendChild(el("h3", "", esc(M.biases[i])));
      head.appendChild(el("span", "tag " + (review ? "no" : "gold"), review ? "Review" : "Mastered"));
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
    mapBtn.hidden = true;
    countEl.textContent = "Insight " + p + " / " + GRADED;
  }

  /* ---------- Router ---------- */
  function go() {
    if (state.at === "map") renderMap();
    else if (state.at === "reflection") renderReflection();
    else if (state.at === "debrief") renderDebrief();
    else renderUnit();
    focusStage();
    if (state.at === "map" && !embedded()) {
      var n = stage.querySelector(".node.open");
      if (n) n.focus({ preventScroll: true });
    }
    shown = Date.now();
  }

  /* Keyboard: 1-4 pick a choice, Enter continues */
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
  if (saved && saved.started && saved.at && saved.at !== "debrief") renderTitle(saved);
  else renderTitle(null);
})();
