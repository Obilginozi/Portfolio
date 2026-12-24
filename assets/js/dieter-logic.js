/*
 * Dieter Clock (web) — rules without a screen: timers, Pomodoro cycle, habits, history and
 * the backup file. The same rules as in the iPhone app (TimerLogic, HabitLogic, BackupManager).
 * Dates are milliseconds, lengths are seconds. Tests: scripts/dieter_test.js
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DieterLogic = factory();
})(this, function () {
  "use strict";

  var DAY_NAMES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  /** Swift stores dates as seconds since 1 January 2001. */
  var SWIFT_EPOCH = Date.UTC(2001, 0, 1);

  // ---------------------------------------------------------------- days

  function startOfDay(ms) {
    var d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }

  /** Calendar days, so a day with a clock change is still one day. */
  function addDays(ms, count) {
    var d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + count).getTime();
  }

  function startOfMonth(ms) {
    var d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  }

  function addMonths(ms, count) {
    var d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth() + count, 1).getTime();
  }

  function daysBetween(from, to) {
    return Math.round((startOfDay(to) - startOfDay(from)) / 86400000);
  }

  function uuid() {
    var c = typeof crypto !== "undefined" ? crypto : null;
    if (c && c.randomUUID) return c.randomUUID().toUpperCase();
    return "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, function () {
      return Math.floor(Math.random() * 16).toString(16);
    }).toUpperCase();
  }

  // ---------------------------------------------------------------- timers

  /**
   * paused = time from earlier runs, startTime = when the current run began.
   * waiting = a Pomodoro phase has ended and the next one has not been started.
   */
  function newTimer(total) {
    return { isRunning: false, startTime: null, paused: 0, total: total || 0, phase: "work", completed: 0, waiting: false };
  }

  function elapsed(timer, now) {
    if (!timer.isRunning) return Math.max(0, timer.paused);
    return Math.max(0, timer.paused + (now - timer.startTime) / 1000);
  }

  function remaining(timer, now) {
    return Math.max(0, timer.total - elapsed(timer, now));
  }

  function endDate(timer) {
    return timer.isRunning ? timer.startTime + (timer.total - timer.paused) * 1000 : null;
  }

  function run(timer, now) {
    if (timer.isRunning) return;
    timer.isRunning = true;
    timer.waiting = false;
    timer.startTime = now;
  }

  function pause(timer, now) {
    if (!timer.isRunning) return;
    timer.paused = elapsed(timer, now);
    timer.isRunning = false;
    timer.startTime = null;
  }

  function isActive(timer) {
    return timer.isRunning || timer.paused > 0;
  }

  /** A stored timer that cannot be trusted (clock changed, damaged data) is dropped. */
  function validTimer(timer, now) {
    if (!timer || typeof timer !== "object") return false;
    if (!(timer.total >= 0) || timer.total > 86400 || !(timer.paused >= 0)) return false;
    if (["work", "shortBreak", "longBreak"].indexOf(timer.phase) < 0 || !(timer.completed >= 0)) return false;
    if (timer.isRunning && typeof timer.startTime !== "number") return false;
    return !(timer.isRunning && timer.startTime - now > 60000);
  }

  var SESSIONS = 4;

  /** Every fourth focus session is followed by the long break; a break by focus. */
  function nextPhase(phase, completed, skipBreak) {
    if (phase !== "work") return { phase: "work", completed: completed };
    completed += 1;
    if (skipBreak) return { phase: "work", completed: completed };
    return { phase: completed % SESSIONS === 0 ? "longBreak" : "shortBreak", completed: completed };
  }

  /** Finished sessions of the cycle on screen. A break still shows the cycle it ends. */
  function finishedInCycle(completed, phase) {
    if (completed <= 0) return 0;
    return phase === "work" ? completed % SESSIONS : (completed - 1) % SESSIONS + 1;
  }

  function clockText(seconds) {
    var total = Math.max(0, Math.floor(seconds + 1e-6));
    var h = Math.floor(total / 3600), m = Math.floor(total % 3600 / 60), s = total % 60;
    return h > 0 ? h + ":" + two(m) + ":" + two(s) : m + ":" + two(s);
  }

  function two(n) { return n < 10 ? "0" + n : String(n); }

  // ---------------------------------------------------------------- habits

  function scheduledDays(days) {
    var valid = (days || []).filter(function (d) { return d >= 0 && d <= 6; });
    return valid.length ? valid : [0, 1, 2, 3, 4, 5, 6];
  }

  function isScheduled(days, ms) {
    return scheduledDays(days).indexOf(new Date(ms).getDay()) >= 0;
  }

  function completedDays(dates) {
    var set = {};
    (dates || []).forEach(function (d) { set[startOfDay(d)] = true; });
    return set;
  }

  function isCompletedOn(habit, ms) {
    return !!completedDays(habit.completionDates)[startOfDay(ms)];
  }

  function nextScheduledDay(days, ms) {
    var day = startOfDay(ms);
    while (!isScheduled(days, day)) day = addDays(day, 1);
    return day;
  }

  function previousScheduledDay(days, ms) {
    var day = addDays(ms, -1);
    while (!isScheduled(days, day)) day = addDays(day, -1);
    return day;
  }

  /**
   * A planned day closes a period that began after the previous planned day. Done on any day
   * in it counts, so a Sunday habit that was done on Saturday is still done.
   */
  function isPeriodMet(end, days, done) {
    var start = previousScheduledDay(days, end);
    for (var day = startOfDay(end); day > start; day = addDays(day, -1)) if (done[day]) return true;
    return false;
  }

  /** The running period never breaks a streak: there is still time. */
  function streaks(habit, now) {
    var done = completedDays(habit.completionDates);
    var keys = Object.keys(done).map(Number);
    if (!keys.length) return { current: 0, longest: 0 };
    var earliest = Math.min.apply(null, keys);
    var end = nextScheduledDay(habit.daysOfWeek, now);
    var history = [];
    for (var i = 0; i < 11000; i++) {
      history.push(isPeriodMet(end, habit.daysOfWeek, done));
      end = previousScheduledDay(habit.daysOfWeek, end);
      if (end < earliest) break;
    }
    if (!history[0]) history.shift();
    var current = history.indexOf(false);
    if (current < 0) current = history.length;
    var longest = 0, runLength = 0;
    history.forEach(function (met) {
      runLength = met ? runLength + 1 : 0;
      longest = Math.max(longest, runLength);
    });
    return { current: current, longest: longest };
  }

  function recalculate(habit, now) {
    var result = streaks(habit, now);
    habit.currentStreak = result.current;
    habit.longestStreak = Math.max(habit.longestStreak || 0, result.longest);
  }

  function setCompleted(habit, isDone, day, now) {
    day = startOfDay(day);
    var already = isCompletedOn(habit, day);
    if (isDone && !already) {
      habit.completionDates.push(day);
      habit.totalCompletions += 1;
    } else if (!isDone && already) {
      habit.completionDates = habit.completionDates.filter(function (d) { return startOfDay(d) !== day; });
      habit.totalCompletions = Math.max(0, habit.totalCompletions - 1);
    }
    recalculate(habit, now);
  }

  /** Today and the six days before it, oldest first. */
  function lastSevenDays(habit, now) {
    var done = completedDays(habit.completionDates), start = startOfDay(habit.createdAt), list = [];
    for (var back = 6; back >= 0; back--) {
      var day = addDays(now, -back);
      list.push({ scheduled: day >= start && isScheduled(habit.daysOfWeek, day), done: !!done[day] });
    }
    return list;
  }

  var AUTOMATIC_DAYS = 66;

  function daysSinceStart(habit, now) {
    return Math.max(0, Math.floor((now - habit.createdAt) / 86400000));
  }

  function isAutomatic(habit, now) {
    return daysSinceStart(habit, now) >= AUTOMATIC_DAYS && habit.currentStreak >= AUTOMATIC_DAYS;
  }

  function newHabit(now) {
    return {
      id: uuid(), title: "", description: "", identityStatement: "", tinyAction: "", cue: "", reward: "",
      scheduledTime: null, daysOfWeek: [0, 1, 2, 3, 4, 5, 6], ifThenStatement: "", createdAt: now, isActive: true,
      currentStreak: 0, longestStreak: 0, totalCompletions: 0, completionDates: [],
      addToCalendar: false, calendarEventID: null, notificationsEnabled: false
    };
  }

  /** Hour and minute of the reminder; ten in the morning when no time is set. */
  function reminderTime(habit) {
    if (habit.scheduledTime == null) return { hour: 10, minute: 0 };
    var d = new Date(habit.scheduledTime);
    return { hour: d.getHours(), minute: d.getMinutes() };
  }

  /** Today's reminder when it is due and the period is not done yet, otherwise null. */
  function dueReminder(habit, now, lateBy) {
    if (!habit.isActive || !habit.notificationsEnabled || !isScheduled(habit.daysOfWeek, now)) return null;
    var time = reminderTime(habit), d = new Date(now);
    var at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), time.hour, time.minute).getTime();
    if (now < at || now - at > lateBy) return null;
    return isPeriodMet(now, habit.daysOfWeek, completedDays(habit.completionDates)) ? null : at;
  }

  // ---------------------------------------------------------------- history

  /** The last 7 days, 30 days or 12 months, today included, and the same length before it. */
  function period(timeframe, now) {
    var today = startOfDay(now), start, previous;
    if (timeframe === "week") { start = addDays(today, -6); previous = addDays(start, -7); }
    else if (timeframe === "month") { start = addDays(today, -29); previous = addDays(start, -30); }
    else { start = addMonths(today, -11); previous = addMonths(start, -12); }
    return { start: start, previous: previous };
  }

  function buckets(timeframe, now, entries) {
    var byMonth = timeframe === "year", totals = {}, list = [];
    entries.forEach(function (e) {
      var key = byMonth ? startOfMonth(e.date) : startOfDay(e.date);
      totals[key] = (totals[key] || 0) + e.value;
    });
    for (var day = period(timeframe, now).start; day <= now; day = byMonth ? addMonths(day, 1) : addDays(day, 1)) {
      list.push({ date: day, value: totals[day] || 0 });
    }
    return list;
  }

  function changePercent(value, before) {
    return before > 0 ? Math.round((value - before) / before * 100) : null;
  }

  function wholeMinutes(sessions) {
    return sessions.reduce(function (sum, s) { return sum + Math.floor(s.duration / 60); }, 0);
  }

  function pomodoroHistory(sessions, timeframe, now) {
    var range = period(timeframe, now);
    var all = sessions.filter(function (s) { return s.isCompleted && s.endDate != null; });
    var inPeriod = all.filter(function (s) { return s.endDate >= range.start; })
      .sort(function (a, b) { return b.endDate - a.endDate; });
    var focus = inPeriod.filter(function (s) { return s.phase === "work"; });
    var before = all.filter(function (s) { return s.phase === "work" && s.endDate >= range.previous && s.endDate < range.start; });
    var minutes = wholeMinutes(focus);

    var perDay = {}, counts = {};
    focus.forEach(function (s) {
      var day = startOfDay(s.endDate);
      perDay[day] = (perDay[day] || 0) + Math.floor(s.duration / 60);
      counts[day] = (counts[day] || 0) + 1;
    });
    var best = null;
    Object.keys(perDay).forEach(function (day) {
      if (perDay[day] > 0 && (!best || perDay[day] > best.minutes)) best = { date: Number(day), minutes: perDay[day] };
    });

    var firstDay = all.reduce(function (min, s) { return Math.min(min, startOfDay(s.endDate)); }, startOfDay(now));
    var days = daysBetween(Math.max(range.start, firstDay), now) + 1;

    // A streak ends yesterday when today has no session yet: it should not break at breakfast.
    var focusDays = completedDays(all.filter(function (s) { return s.phase === "work"; }).map(function (s) { return s.endDate; }));
    var day = startOfDay(now), streak = 0;
    if (!focusDays[day]) day = addDays(day, -1);
    while (focusDays[day]) { streak += 1; day = addDays(day, -1); }
    var longest = 0;
    Object.keys(focusDays).map(Number).forEach(function (first) {
      if (focusDays[addDays(first, -1)]) return;
      var length = 0;
      for (var d = first; focusDays[d]; d = addDays(d, 1)) length += 1;
      longest = Math.max(longest, length);
    });

    return {
      isEmpty: !all.length, sessions: inPeriod, focus: focus, minutes: minutes,
      change: changePercent(minutes, wholeMinutes(before)), average: Math.round(minutes / Math.max(1, days)),
      streak: streak, longestStreak: longest, best: best,
      breakMinutes: wholeMinutes(inPeriod.filter(function (s) { return s.phase !== "work"; })),
      buckets: buckets(timeframe, now, focus.map(function (s) { return { date: s.endDate, value: Math.floor(s.duration / 60) }; })),
      counts: counts
    };
  }

  /** The same end can be noticed twice (two tabs); it is one session. */
  function alreadyRecorded(sessions, phase, end) {
    return sessions.some(function (s) {
      return s.isCompleted && s.phase === phase && s.endDate != null && Math.abs(s.endDate - end) < 2000;
    });
  }

  function presetStreak(dates, now) {
    var done = completedDays(dates), streak = 0;
    for (var day = startOfDay(now); done[day]; day = addDays(day, -1)) streak += 1;
    return streak;
  }

  function scheduledDayCount(days, from, through) {
    var count = 0;
    for (var day = startOfDay(from); day <= through; day = addDays(day, 1)) if (isScheduled(days, day)) count += 1;
    return count;
  }

  /** Done ÷ planned, each habit from the day it was created. */
  function completionRate(habits, from, now) {
    var planned = 0, done = 0, today = startOfDay(now);
    habits.forEach(function (h) {
      var start = Math.max(from, startOfDay(h.createdAt));
      planned += scheduledDayCount(h.daysOfWeek, start, today);
      done += Object.keys(completedDays(h.completionDates)).map(Number).filter(function (d) {
        return d >= start && d <= today && isScheduled(h.daysOfWeek, d);
      }).length;
    });
    return planned ? Math.min(1, done / planned) : null;
  }

  function habitHistory(habits, timeframe, now) {
    var range = period(timeframe, now);
    function count(list, from, to) {
      var days = [];
      list.forEach(function (h) {
        Object.keys(completedDays(h.completionDates)).map(Number).forEach(function (d) {
          if (d >= from && d < to) days.push(d);
        });
      });
      return days;
    }
    var days = count(habits, range.start, Infinity), counts = {};
    days.forEach(function (d) { counts[d] = (counts[d] || 0) + 1; });
    return {
      total: days.length,
      change: changePercent(days.length, count(habits, range.previous, range.start).length),
      rate: completionRate(habits, range.start, now),
      streak: habits.reduce(function (m, h) { return Math.max(m, h.currentStreak); }, 0),
      longestStreak: habits.reduce(function (m, h) { return Math.max(m, h.longestStreak); }, 0),
      buckets: buckets(timeframe, now, days.map(function (d) { return { date: d, value: 1 }; })),
      counts: counts,
      habits: habits.map(function (h) {
        return { habit: h, count: count([h], range.start, Infinity).length, rate: completionRate([h], range.start, now) };
      })
    };
  }

  /** Columns of seven days, oldest week first, Monday at the top. */
  function gridWeeks(weeks, now) {
    var monday = addDays(now, -((new Date(now).getDay() + 6) % 7)), columns = [];
    for (var w = weeks - 1; w >= 0; w--) {
      var column = [];
      for (var d = 0; d < 7; d++) column.push(addDays(monday, d - w * 7));
      columns.push(column);
    }
    return columns;
  }

  // ---------------------------------------------------------------- backup

  var HABIT_DATES = ["scheduledTime", "createdAt", "completionDates"];
  var PRESET_DATES = ["createdAt", "lastUsedDate", "completionDates"];
  var SESSION_DATES = ["startDate", "endDate"];
  var FILES = {
    habits: { name: "habits.json", dates: HABIT_DATES },
    presets: { name: "pomodoro_presets.json", dates: PRESET_DATES },
    sessions: { name: "pomodoro_sessions.json", dates: SESSION_DATES },
    stopwatch: { name: "stopwatch_sessions.json", dates: ["endDate"] }
  };

  function convertDates(list, keys, convert) {
    return list.map(function (item) {
      var copy = {};
      Object.keys(item).forEach(function (key) {
        var value = item[key];
        if (value == null) return; // Swift leaves empty values out.
        if (keys.indexOf(key) >= 0) value = Array.isArray(value) ? value.map(convert) : convert(value);
        copy[key] = value;
      });
      return copy;
    });
  }

  function toBase64(text) {
    if (typeof Buffer !== "undefined") return Buffer.from(text, "utf8").toString("base64");
    var bytes = new TextEncoder().encode(text), binary = "";
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }

  function fromBase64(text) {
    if (typeof Buffer !== "undefined") return Buffer.from(text, "base64").toString("utf8");
    var binary = atob(text), bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }

  /** The file format of the iPhone and Android apps, so data can move between them. */
  function makeBackup(data, settings, now) {
    var files = {};
    Object.keys(FILES).forEach(function (key) {
      var list = convertDates(data[key], FILES[key].dates, function (ms) { return (ms - SWIFT_EPOCH) / 1000; });
      files[FILES[key].name] = toBase64(JSON.stringify(list));
    });
    return JSON.stringify({
      schemaVersion: 1,
      exportedAt: new Date(now).toISOString().replace(/\.\d+Z$/, "Z"),
      files: files,
      settings: settings
    });
  }

  function isText(v) { return typeof v === "string"; }
  function isNumber(v) { return typeof v === "number" && isFinite(v); }

  var CHECKS = {
    habits: function (h) {
      return isText(h.title) && isNumber(h.createdAt) && Array.isArray(h.daysOfWeek) &&
        Array.isArray(h.completionDates) && h.completionDates.every(isNumber);
    },
    presets: function (p) {
      return isText(p.name) && [p.workMinutes, p.breakMinutes, p.longBreakMinutes].every(function (m) {
        return isNumber(m) && m >= 1 && m <= 180;
      });
    },
    sessions: function (s) { return isNumber(s.startDate) && isNumber(s.duration) && ["work", "shortBreak", "longBreak"].indexOf(s.phase) >= 0; },
    stopwatch: function (s) { return isNumber(s.endDate) && isNumber(s.duration); }
  };

  /** Returns {data, settings} or throws. Nothing is changed unless the whole file is good. */
  function readBackup(text) {
    var root = JSON.parse(text);
    if (!root || root.schemaVersion !== 1 || !root.files || typeof root.files !== "object") throw new Error("invalid backup");
    var data = {};
    Object.keys(FILES).forEach(function (key) {
      var raw = root.files[FILES[key].name];
      if (raw == null) return;
      var list = JSON.parse(fromBase64(raw));
      if (!Array.isArray(list)) throw new Error("invalid backup");
      list = convertDates(list, FILES[key].dates, function (s) { return Math.round(s * 1000) + SWIFT_EPOCH; });
      if (!list.every(CHECKS[key])) throw new Error("invalid backup");
      if (key === "habits") {
        list = list.map(function (h) {
          var base = newHabit(h.createdAt);
          Object.keys(h).forEach(function (k) { base[k] = h[k]; });
          base.daysOfWeek = scheduledDays(base.daysOfWeek).slice().sort();
          return base;
        });
      }
      data[key] = list.map(function (item) { if (!isText(item.id)) item.id = uuid(); return item; });
    });
    return { data: data, settings: root.settings && typeof root.settings === "object" ? root.settings : {} };
  }

  // ---------------------------------------------------------------- calendar file

  function icsText(text) {
    return String(text).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }

  /** A line may be 75 bytes long; longer ones continue on the next line after a space. */
  function icsFold(line) {
    var out = "", size = 0;
    Array.from(line).forEach(function (ch) {
      var code = ch.codePointAt(0), bytes = code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
      if (size + bytes > 74) { out += "\r\n "; size = 1; }
      out += ch;
      size += bytes;
    });
    return out;
  }

  /** The habit on its days for 66 days, 15 minutes each, with a reminder. */
  function calendarFile(habit, now) {
    var time = reminderTime(habit), first = nextScheduledDay(habit.daysOfWeek, now);
    function stamp(day, hour, minute) {
      var d = new Date(day), end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, minute);
      return "" + end.getFullYear() + two(end.getMonth() + 1) + two(end.getDate()) + "T" + two(end.getHours()) + two(end.getMinutes()) + "00";
    }
    var note = habit.ifThenStatement || habit.tinyAction;
    return [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dieter Clock//Web//EN", "CALSCALE:GREGORIAN",
      "X-WR-CALNAME:Dieter Calendar", "BEGIN:VEVENT",
      "UID:" + habit.id + "@dieterclock",
      "DTSTAMP:" + new Date(now).toISOString().replace(/[-:]|\.\d+/g, ""),
      "DTSTART:" + stamp(first, time.hour, time.minute),
      "DTEND:" + stamp(first, time.hour, time.minute + 15),
      "RRULE:FREQ=WEEKLY;BYDAY=" + scheduledDays(habit.daysOfWeek).slice().sort().map(function (d) { return DAY_NAMES[d]; }).join(",") +
        ";UNTIL=" + stamp(addDays(now, AUTOMATIC_DAYS), 23, 59),
      "SUMMARY:" + icsText(habit.title)
    ].concat(note ? ["DESCRIPTION:" + icsText(note)] : []).concat([
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + icsText(habit.title), "TRIGGER:PT0M", "END:VALARM",
      "END:VEVENT", "END:VCALENDAR", ""
    ]).map(icsFold).join("\r\n");
  }

  return {
    startOfDay: startOfDay, addDays: addDays, startOfMonth: startOfMonth, uuid: uuid,
    newTimer: newTimer, elapsed: elapsed, remaining: remaining, endDate: endDate, run: run, pause: pause,
    isActive: isActive, validTimer: validTimer, nextPhase: nextPhase, finishedInCycle: finishedInCycle,
    SESSIONS: SESSIONS, clockText: clockText, two: two,
    isScheduled: isScheduled, isCompletedOn: isCompletedOn, completedDays: completedDays, setCompleted: setCompleted,
    recalculate: recalculate, streaks: streaks, lastSevenDays: lastSevenDays, daysSinceStart: daysSinceStart,
    isAutomatic: isAutomatic, AUTOMATIC_DAYS: AUTOMATIC_DAYS, newHabit: newHabit, dueReminder: dueReminder,
    pomodoroHistory: pomodoroHistory, habitHistory: habitHistory, alreadyRecorded: alreadyRecorded,
    presetStreak: presetStreak, gridWeeks: gridWeeks,
    makeBackup: makeBackup, readBackup: readBackup, calendarFile: calendarFile
  };
});
