/*
 * TeachReady course player.
 * Renders content.js, tracks progress, and reports to the LMS through scorm.js.
 */
(function () {
  var C = window.COURSE;
  var SCORM = window.SCORM;
  var $ = function (id) { return document.getElementById(id); };
  var main = $("main");
  var LETTERS = "abcd";

  var checks = [];
  var scenarios = [];
  C.lessons.forEach(function (l) {
    l.blocks.forEach(function (b) {
      if (b.type === "check") checks.push({ id: b.id, lesson: l.id });
      if (b.type === "scenario") scenarios.push({ id: b.id, lesson: l.id });
    });
  });

  var state = { visited: {}, checks: {}, scen: {}, lesson: null };

  // ---------- Progress ----------
  function lessonDone(lesson) {
    if (!state.visited[lesson.id]) return false;
    return lesson.blocks.every(function (b) {
      if (b.type === "check") return state.checks[b.id] && state.checks[b.id].solved;
      if (b.type === "scenario") return state.scen[b.id] && state.scen[b.id].done;
      return true;
    });
  }
  function doneCount() { return C.lessons.filter(lessonDone).length; }
  function score() {
    var correct = checks.filter(function (c) { return state.checks[c.id] && state.checks[c.id].first === "correct"; }).length;
    return Math.round((correct / checks.length) * 100);
  }
  function persist() {
    SCORM.save(state, state.lesson || "cover");
    var answered = checks.filter(function (c) { return state.checks[c.id]; }).length;
    if (answered) SCORM.setScore(score());
    if (doneCount() === C.lessons.length) SCORM.complete(score(), true);
    renderNav();
  }

  // ---------- Navigation ----------
  function renderNav() {
    var nav = $("lessonNav");
    nav.innerHTML = "";
    C.lessons.forEach(function (l, i) {
      var li = document.createElement("li");
      li.className = lessonDone(l) ? "done" : "";
      var a = document.createElement("a");
      a.href = "#/lesson/" + l.id;
      if (state.lesson === l.id) a.setAttribute("aria-current", "page");
      a.innerHTML = '<span class="status" aria-hidden="true"><span>' + (i + 1) + "</span></span><span></span>";
      a.lastChild.textContent = l.title;
      if (lessonDone(l)) a.setAttribute("aria-label", l.title + ", complete");
      li.appendChild(a);
      nav.appendChild(li);
    });
    var pct = Math.round((doneCount() / C.lessons.length) * 100);
    $("progressBar").style.width = pct + "%";
    $("progressText").textContent = pct + "% complete";
    $("topbarProgress").textContent = pct + "%";
  }

  function closeMenu() {
    $("sidebar").classList.remove("open");
    $("scrim").hidden = true;
    $("menuBtn").setAttribute("aria-expanded", "false");
  }
  $("menuBtn").addEventListener("click", function () {
    var open = !$("sidebar").classList.contains("open");
    $("sidebar").classList.toggle("open", open);
    $("scrim").hidden = !open;
    $("menuBtn").setAttribute("aria-expanded", String(open));
  });
  $("scrim").addEventListener("click", closeMenu);

  // ---------- Helpers ----------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  var ICONS = {
    mail: '<path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    chat: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',
    access: '<circle cx="12" cy="4.5" r="1.8"/><path d="M5 8l7 1.5L19 8M12 9.5V14l-3 6M12 14l3 6"/>',
    doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    check: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7H4V5h11"/>'
  };
  function head(kind, name, icon, stepText) {
    var h = el("div", "activity-head");
    h.innerHTML = '<span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[icon] + "</svg></span>";
    var t = el("div");
    t.appendChild(el("p", "kind", kind));
    t.appendChild(el("p", "name", name));
    h.appendChild(t);
    if (stepText) { var s = el("span", "step", stepText); h.appendChild(s); }
    return h;
  }

  // ---------- Blocks ----------
  var render = {
    lead: function (b) { return el("p", "lead", b.text); },
    heading: function (b) { return el("h3", null, b.text); },
    text: function (b) { return el("p", null, b.text); },
    note: function (b) { return el("p", "note", b.text); },
    list: function (b) {
      var ol = el(b.style === "numbered" ? "ol" : "ul", "list " + b.style);
      b.items.forEach(function (t) { ol.appendChild(el("li", null, t)); });
      return ol;
    },
    image: function (b) {
      var f = el("figure", b.size || "");
      var img = el("img");
      img.src = b.src; img.alt = b.alt; img.loading = "lazy";
      img.addEventListener("click", function () { lightbox(b.src, b.alt); });
      f.appendChild(img);
      if (b.caption) f.appendChild(el("figcaption", null, b.caption));
      return f;
    },
    compare: function (b) {
      var w = el("div", "compare");
      [["before", b.before], ["after", b.after]].forEach(function (p) {
        var c = el("div", "card " + p[0]);
        c.appendChild(el("p", "card-label", p[1].label));
        c.appendChild(el("p", "q", "“" + p[1].text + "”"));
        c.appendChild(el("p", "n", p[1].note));
        w.appendChild(c);
      });
      return w;
    },
    steps: function (b) {
      var c = el("div", "card steps");
      c.appendChild(el("p", "card-label", b.title));
      if (b.subtitle) c.appendChild(el("p", "steps-sub", b.subtitle));
      var ol = el("ol");
      b.items.forEach(function (t) { ol.appendChild(el("li", null, t)); });
      c.appendChild(ol);
      var btn = el("button", "copy-btn", "Copy these steps");
      btn.type = "button";
      btn.addEventListener("click", function () {
        var text = "How to record and post a video in a Canvas discussion\n" + b.items.map(function (t, i) { return i + 1 + ". " + t; }).join("\n");
        var done = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy these steps"; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, done); else done();
      });
      c.appendChild(btn);
      return c;
    },
    video: function (b) {
      var a = el("a", "card video");
      a.href = b.url; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.innerHTML = '<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z"/></svg></span>';
      var t = el("div");
      t.appendChild(el("p", "t", "Watch: " + b.title));
      t.appendChild(el("p", "c", b.credit));
      a.appendChild(t);
      a.appendChild(el("span", "ext", "Opens in a new tab ↗"));
      return a;
    },
    research: function (b) {
      var d = el("div", "research");
      d.appendChild(el("p", "card-label", "Research behind this"));
      var ul = el("ul");
      b.items.forEach(function (t) { ul.appendChild(el("li", null, t)); });
      d.appendChild(ul);
      if (b.reviewed) d.appendChild(el("p", "reviewed", b.reviewed));
      return d;
    },
    wrap: function (b) {
      var d = el("div", "wrap");
      d.appendChild(el("h3", null, b.heading));
      d.appendChild(el("p", null, b.text));
      return d;
    },
    check: renderCheck,
    scenario: renderScenario
  };

  function renderCheck(b) {
    var box = el("section", "activity");
    box.setAttribute("aria-label", "Knowledge check");
    box.appendChild(head("Knowledge check", "Check your understanding", "check"));
    var body = el("div", "activity-body");
    var qid = "q-" + b.id;
    var q = el("p", "prompt", b.question); q.id = qid;
    body.appendChild(q);
    var opts = el("div", "options");
    opts.setAttribute("role", "radiogroup");
    opts.setAttribute("aria-labelledby", qid);
    body.appendChild(opts);
    var fb = el("div"); fb.setAttribute("aria-live", "polite");
    body.appendChild(fb);
    var foot = el("div", "activity-foot");
    var submit = el("button", "btn btn-primary", "Submit"); submit.type = "button"; submit.disabled = true;
    foot.appendChild(submit);
    body.appendChild(foot);
    box.appendChild(body);

    var selected = null;
    var shownAt = Date.now();
    var order = shuffle(b.options.map(function (o, i) { return i; }));
    var buttons = order.map(function (idx, pos) {
      var o = b.options[idx];
      var btn = el("button", "opt"); btn.type = "button";
      btn.setAttribute("role", "radio"); btn.setAttribute("aria-checked", "false");
      btn.dataset.idx = idx;
      btn.innerHTML = '<span class="mark" aria-hidden="true">' + LETTERS[pos].toUpperCase() + "</span><span></span>";
      btn.lastChild.textContent = o.text;
      btn.addEventListener("click", function () {
        if (btn.disabled) return;
        buttons.forEach(function (x) { x.setAttribute("aria-checked", "false"); });
        btn.setAttribute("aria-checked", "true");
        selected = idx; submit.disabled = false;
      });
      opts.appendChild(btn);
      return btn;
    });

    function showResult(idx, correct) {
      var o = b.options[idx];
      buttons.forEach(function (x) {
        x.setAttribute("aria-checked", "false");
        if (+x.dataset.idx === idx) x.classList.add(correct ? "is-correct" : "is-wrong");
      });
      fb.innerHTML = "";
      var f = el("div", "feedback " + (correct ? "good" : "bad"));
      f.appendChild(el("b", null, correct ? "Correct" : "Not quite"));
      f.appendChild(document.createTextNode(o.feedback));
      fb.appendChild(f);
    }

    function lock() {
      opts.classList.add("done");
      buttons.forEach(function (x) { x.disabled = true; });
      foot.innerHTML = "";
      foot.appendChild(el("span", "done-note", "✓ Complete"));
    }

    submit.addEventListener("click", function () {
      if (selected == null) return;
      var o = b.options[selected];
      var correct = !!o.correct;
      var rec = state.checks[b.id];
      if (!rec) {
        var best = b.options.findIndex(function (x) { return x.correct; });
        SCORM.recordChoice(b.id, LETTERS[selected], LETTERS[best], correct ? "correct" : "wrong", Date.now() - shownAt);
        rec = state.checks[b.id] = { first: correct ? "correct" : "wrong", solved: false };
      }
      showResult(selected, correct);
      if (correct) {
        rec.solved = true;
        lock();
      } else {
        var wrongBtn = buttons.filter(function (x) { return +x.dataset.idx === selected; })[0];
        wrongBtn.disabled = true;
        foot.innerHTML = "";
        var retry = el("button", "btn btn-outline", "Try again"); retry.type = "button";
        retry.addEventListener("click", function () {
          fb.innerHTML = ""; selected = null;
          foot.innerHTML = ""; foot.appendChild(submit); submit.disabled = true;
          buttons.filter(function (x) { return !x.disabled; })[0].focus();
        });
        foot.appendChild(retry);
        retry.focus();
      }
      persist();
    });

    if (state.checks[b.id] && state.checks[b.id].solved) {
      var ci = b.options.findIndex(function (x) { return x.correct; });
      showResult(ci, true);
      lock();
    }
    return box;
  }

  function renderScenario(b) {
    var box = el("section", "activity");
    box.setAttribute("aria-label", "Scenario: " + b.title);
    var rec = state.scen[b.id] || (state.scen[b.id] = { step: 0, done: false, firsts: [] });
    var shownAt;

    function draw() {
      box.innerHTML = "";
      var stepIdx = Math.min(rec.step, b.steps.length - 1);
      box.appendChild(head("Scenario", b.title, b.icon, "Decision " + (stepIdx + 1) + " of " + b.steps.length));
      var body = el("div", "activity-body");
      box.appendChild(body);
      var step = b.steps[stepIdx];
      body.appendChild(el("p", "prompt", step.prompt));
      var opts = el("div", "options");
      body.appendChild(opts);
      var fb = el("div"); fb.setAttribute("aria-live", "polite");
      body.appendChild(fb);
      var foot = el("div", "activity-foot");
      body.appendChild(foot);
      shownAt = Date.now();

      var order = shuffle(step.options.map(function (o, i) { return i; }));
      var buttons = order.map(function (idx, pos) {
        var o = step.options[idx];
        var btn = el("button", "opt"); btn.type = "button";
        btn.dataset.idx = idx;
        btn.innerHTML = '<span class="mark" aria-hidden="true">' + LETTERS[pos].toUpperCase() + "</span><span></span>";
        btn.lastChild.textContent = o.text;
        btn.addEventListener("click", function () { choose(idx, btn); });
        opts.appendChild(btn);
        return btn;
      });

      if (rec.done) {
        var bi = step.options.findIndex(function (o) { return o.tier === "best"; });
        var bb = buttons.filter(function (x) { return +x.dataset.idx === bi; })[0];
        bb.classList.add("is-correct");
        buttons.forEach(function (x) { x.disabled = true; });
        opts.classList.add("done");
        var f0 = el("div", "feedback good");
        f0.appendChild(el("b", null, "Scenario complete"));
        f0.appendChild(document.createTextNode(step.options[bi].feedback));
        fb.appendChild(f0);
        var again = el("button", "btn btn-outline", "Replay scenario"); again.type = "button";
        again.addEventListener("click", function () { rec.step = 0; rec.replay = true; rec.done = false; draw(); });
        foot.appendChild(again);
        return;
      }

      function choose(idx, btn) {
        var o = step.options[idx];
        if (rec.firsts[stepIdx] == null && !rec.replay) {
          var best = step.options.findIndex(function (x) { return x.tier === "best"; });
          var result = o.tier === "best" ? "correct" : o.tier === "partial" ? "neutral" : "wrong";
          rec.firsts[stepIdx] = result;
          SCORM.recordChoice(b.id + "-" + (stepIdx + 1), LETTERS[idx], LETTERS[best], result, Date.now() - shownAt);
        }
        btn.classList.add(o.tier === "best" ? "is-correct" : o.tier === "partial" ? "is-partial" : "is-wrong");
        btn.classList.add("chosen");
        btn.disabled = true;
        fb.innerHTML = "";
        var tone = o.tier === "best" ? "good" : o.tier === "partial" ? "mid" : "bad";
        var f = el("div", "feedback " + tone);
        f.appendChild(el("b", null, o.tier === "best" ? "Strong move" : o.tier === "partial" ? "Partly there" : "That backfires"));
        f.appendChild(document.createTextNode(o.feedback));
        fb.appendChild(f);
        foot.innerHTML = "";
        if (o.tier === "best") {
          buttons.forEach(function (x) { x.disabled = true; });
          opts.classList.add("done");
          var last = stepIdx === b.steps.length - 1;
          var next = el("button", "btn btn-primary", last ? "Finish scenario" : "Next decision"); next.type = "button";
          next.addEventListener("click", function () {
            if (last) { rec.done = true; rec.replay = false; persist(); draw(); }
            else { rec.step = stepIdx + 1; persist(); draw(); box.querySelector(".prompt").focus && box.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
          });
          foot.appendChild(next);
          next.focus();
        } else {
          buttons.forEach(function (x) { if (x !== btn && !x.classList.contains("chosen")) x.disabled = true; });
          var retry = el("button", "btn btn-outline", "Try another approach"); retry.type = "button";
          retry.addEventListener("click", function () {
            fb.innerHTML = ""; foot.innerHTML = "";
            buttons.forEach(function (x) { if (!x.classList.contains("chosen")) x.disabled = false; });
            buttons.filter(function (x) { return !x.disabled; })[0].focus();
          });
          foot.appendChild(retry);
          retry.focus();
        }
        persist();
      }
    }
    draw();
    return box;
  }

  function lightbox(src, alt) {
    var d = el("div", "lightbox");
    d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Image preview");
    var img = el("img"); img.src = src; img.alt = alt;
    d.appendChild(img);
    var close = function () { d.remove(); document.removeEventListener("keydown", esc); };
    var esc = function (e) { if (e.key === "Escape") close(); };
    d.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    document.body.appendChild(d);
  }

  // ---------- Pages ----------
  function cover() {
    state.lesson = null;
    var started = Object.keys(state.visited).length > 0;
    var s = el("section", "cover");
    var inner = el("div", "cover-inner");
    inner.innerHTML = '<p class="eyebrow"><span class="brand-mark" aria-hidden="true">DL</span></p>';
    inner.firstChild.appendChild(document.createTextNode(C.brand));
    inner.appendChild(el("h1", null, C.title));
    inner.appendChild(el("p", "desc", C.description));
    var obj = el("div", "objectives");
    obj.appendChild(el("h2", null, "By the end of this course, you'll be able to:"));
    var ul = el("ul");
    C.objectives.forEach(function (o) { ul.appendChild(el("li", null, o)); });
    obj.appendChild(ul);
    inner.appendChild(obj);
    var actions = el("div", "actions");
    var first = C.lessons.find(function (l) { return !lessonDone(l); }) || C.lessons[0];
    var go = el("a", "btn btn-light", started ? "Continue where you left off" : "Start the course");
    go.href = "#/lesson/" + (started ? first.id : C.lessons[0].id);
    actions.appendChild(go);
    if (started) {
      var restart = el("a", "btn btn-ghost-light", "Start from lesson 1");
      restart.href = "#/lesson/" + C.lessons[0].id;
      actions.appendChild(restart);
    }
    inner.appendChild(actions);
    inner.appendChild(el("p", "cover-meta", C.lessons.length + " lessons · About 45 minutes · Includes scenarios and knowledge checks"));
    s.appendChild(inner);
    return s;
  }

  function lessonPage(lesson) {
    var i = C.lessons.indexOf(lesson);
    state.lesson = lesson.id;
    state.visited[lesson.id] = true;
    var frag = document.createDocumentFragment();
    var h = el("header", "lesson-head");
    var hi = el("div", "lesson-head-inner");
    hi.appendChild(el("p", "lesson-num", "Lesson " + (i + 1) + " of " + C.lessons.length));
    hi.appendChild(el("h1", null, lesson.title));
    var goal = el("p", "lesson-goal");
    goal.appendChild(el("b", null, "In this lesson"));
    goal.appendChild(document.createTextNode(lesson.objective));
    hi.appendChild(goal);
    h.appendChild(hi);
    frag.appendChild(h);
    var body = el("div", "lesson-body");
    lesson.blocks.forEach(function (b) { body.appendChild(render[b.type](b)); });

    var foot = el("div", "lesson-foot");
    var prev = el("a", "btn btn-outline", "← Previous");
    prev.href = i > 0 ? "#/lesson/" + C.lessons[i - 1].id : "#/";
    foot.appendChild(prev);
    var hint = el("span", "hint");
    foot.appendChild(hint);
    var next = el("a", "btn btn-primary", i < C.lessons.length - 1 ? "Next lesson →" : "Finish course →");
    next.href = i < C.lessons.length - 1 ? "#/lesson/" + C.lessons[i + 1].id : "#/finish";
    foot.appendChild(next);
    body.appendChild(foot);
    var updateHint = function () { hint.textContent = lessonDone(lesson) ? "✓ Lesson complete" : "Complete the activities to finish this lesson"; };
    updateHint();
    body.addEventListener("click", function () { setTimeout(updateHint, 0); });
    frag.appendChild(body);
    return frag;
  }

  function finishPage() {
    state.lesson = "finish";
    var s = el("section", "finish");
    var inner = el("div", "finish-inner");
    var all = doneCount() === C.lessons.length;
    var scenDone = scenarios.filter(function (x) { return state.scen[x.id] && state.scen[x.id].done; }).length;
    inner.appendChild(el("p", "lesson-num", all ? "Course complete" : "Almost there"));
    inner.appendChild(el("h1", null, all ? "You're ready to teach online." : "A few activities left."));
    inner.appendChild(el("p", null, all
      ? "You've worked through communication, context, outcomes, grading, engagement, quizzing, accessibility, and assignment design. Bring one change into your course this week, then add another."
      : "Finish the remaining scenarios and knowledge checks to complete the course. Your progress is saved."));
    var stats = el("div", "finish-stats");
    [[doneCount() + " / " + C.lessons.length, "Lessons complete"], [score() + "%", "Knowledge checks right on the first try"], [scenDone + " / " + scenarios.length, "Scenarios completed"]].forEach(function (p) {
      var d = el("div"); d.appendChild(el("b", null, p[0])); d.appendChild(el("span", null, p[1])); stats.appendChild(d);
    });
    inner.appendChild(stats);
    var actions = el("div", "actions");
    if (!all) {
      var todo = C.lessons.find(function (l) { return !lessonDone(l); });
      var a = el("a", "btn btn-light", "Pick up where you left off"); a.href = "#/lesson/" + todo.id; a.setAttribute("aria-label", "Go to " + todo.title); actions.appendChild(a);
    }
    var back = el("a", "btn btn-ghost-light", "Back to course overview"); back.href = "#/"; actions.appendChild(back);
    inner.appendChild(actions);
    s.appendChild(inner);
    return s;
  }

  // ---------- Router ----------
  function route() {
    var hash = location.hash.replace(/^#\/?/, "");
    var parts = hash.split("/");
    main.innerHTML = "";
    var title = C.title;
    if (parts[0] === "lesson") {
      var lesson = C.lessons.find(function (l) { return l.id === parts[1]; }) || C.lessons[0];
      main.appendChild(lessonPage(lesson));
      title = lesson.title;
    } else if (parts[0] === "finish") {
      main.appendChild(finishPage());
    } else {
      main.appendChild(cover());
    }
    $("topbarTitle").textContent = title;
    document.title = title + " | " + C.brand;
    closeMenu();
    persist();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }

  // ---------- Boot ----------
  $("brandName").textContent = C.brand;
  $("sideTitle").textContent = C.title;
  SCORM.maxScore = 100;
  SCORM.start();
  var saved = SCORM.resumeData();
  if (saved && saved.visited) {
    state.visited = saved.visited || {};
    state.checks = saved.checks || {};
    state.scen = saved.scen || {};
    if (!location.hash && saved.lesson && saved.lesson !== "finish") location.hash = "#/lesson/" + saved.lesson;
  }
  window.addEventListener("hashchange", route);
  route();
})();
