/*
 * Minimal SCORM 1.2 runtime wrapper.
 * Finds the LMS API, tracks status, score, interactions, and resume data.
 * When no LMS is present the module still runs: calls become no-ops.
 */
(function () {
  var api = null;
  var started = false;
  var finished = false;
  var startTime = Date.now();
  var interactionCount = 0;

  function findAPI(win) {
    var tries = 0;
    while (win && tries < 10) {
      try {
        if (win.API) return win.API;
      } catch (e) {
        return null; // cross-origin parent: stop looking
      }
      if (!win.parent || win.parent === win) break;
      win = win.parent;
      tries++;
    }
    return null;
  }

  function locate() {
    return findAPI(window) || (window.opener ? findAPI(window.opener) : null);
  }

  function get(key) {
    if (!api) return "";
    return String(api.LMSGetValue(key) || "");
  }

  function set(key, value) {
    if (!api) return false;
    return api.LMSSetValue(key, String(value)) === "true";
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  // SCORM 1.2 CMITimespan: HHHH:MM:SS
  function timespan(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var hh = String(h);
    while (hh.length < 4) hh = "0" + hh;
    return hh + ":" + pad(m) + ":" + pad(s % 60);
  }

  // SCORM 1.2 CMITime: HH:MM:SS
  function clock() {
    var d = new Date();
    return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }

  var SCORM = {
    maxScore: 100,

    get connected() {
      return !!api;
    },

    start: function () {
      if (started) return;
      started = true;
      api = locate();
      if (!api) return;
      api.LMSInitialize("");
      var status = get("cmi.core.lesson_status");
      if (status === "not attempted" || status === "") set("cmi.core.lesson_status", "incomplete");
      interactionCount = parseInt(get("cmi.interactions._count"), 10) || 0;
      set("cmi.core.score.min", 0);
      set("cmi.core.score.max", SCORM.maxScore);
      api.LMSCommit("");
    },

    // Returns saved progress from a previous session, or null.
    resumeData: function () {
      if (!api) return null;
      if (get("cmi.core.entry") !== "resume") return null;
      var raw = get("cmi.suspend_data");
      if (!raw) return null;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return null;
      }
    },

    save: function (state, location) {
      if (!api) return;
      set("cmi.suspend_data", JSON.stringify(state));
      set("cmi.core.lesson_location", location);
      set("cmi.core.exit", "suspend");
      api.LMSCommit("");
    },

    // One SCORM interaction per decision point.
    recordChoice: function (decisionId, response, best, outcome, latencyMs) {
      // Records one interaction. Responses are single letters (a, b, c, d).
      if (!api) return;
      var n = "cmi.interactions." + interactionCount + ".";
      set(n + "id", decisionId);
      set(n + "type", "choice");
      set(n + "time", clock());
      set(n + "student_response", response.toLowerCase());
      set(n + "correct_responses.0.pattern", best.toLowerCase());
      set(n + "result", outcome);
      set(n + "latency", timespan(latencyMs));
      interactionCount++;
      api.LMSCommit("");
    },

    setScore: function (score) {
      if (!api) return;
      set("cmi.core.score.raw", score);
      api.LMSCommit("");
    },

    complete: function (score, keepResume) {
      if (!api) return;
      set("cmi.core.score.raw", score);
      set("cmi.core.lesson_status", "completed");
      if (!keepResume) {
        set("cmi.core.exit", "");
        set("cmi.suspend_data", "");
      }
      api.LMSCommit("");
    },

    finish: function () {
      if (!api || finished) return;
      finished = true;
      set("cmi.core.session_time", timespan(Date.now() - startTime));
      api.LMSCommit("");
      api.LMSFinish("");
    }
  };

  window.addEventListener("pagehide", function () {
    SCORM.finish();
  });
  window.addEventListener("beforeunload", function () {
    SCORM.finish();
  });

  window.SCORM = SCORM;
})();
