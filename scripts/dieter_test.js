// Tests for assets/js/dieter-logic.js. Usage: node scripts/dieter_test.js
const assert = require("assert");
const L = require("../assets/js/dieter-logic.js");
const at = (y, m, d, h = 0, min = 0, s = 0) => new Date(y, m - 1, d, h, min, s).getTime();
const tests = {
  "a timer counts only while it runs"() {
    const t = L.newTimer(300), t0 = at(2026, 12, 24, 10);
    L.run(t, t0);
    assert.equal(L.remaining(t, t0 + 60000), 240);
    L.pause(t, t0 + 60000);
    assert.equal(L.remaining(t, t0 + 999000), 240);
    L.run(t, t0 + 1000000);
    assert.equal(L.endDate(t), t0 + 1240000);
  },
  "damaged timers are dropped"() {
    const now = Date.now(), t = L.newTimer(300);
    assert(L.validTimer(t, now));
    assert(!L.validTimer({ ...t, isRunning: true }, now));
    assert(!L.validTimer({ ...t, isRunning: true, startTime: now + 120000 }, now));
    assert(!L.validTimer({ ...t, total: "x" }, now));
    assert(!L.validTimer(null, now));
  },
  "long break after every fourth session"() {
    const phases = [];
    let s = { phase: "work", completed: 0 };
    for (let i = 0; i < 8; i++) { s = L.nextPhase(s.phase, s.completed, false); phases.push(s.phase); }
    assert.deepEqual(phases, ["shortBreak", "work", "shortBreak", "work", "shortBreak", "work", "longBreak", "work"]);
    assert.deepEqual(L.nextPhase("work", 3, true), { phase: "work", completed: 4 });
    assert.equal(L.finishedInCycle(4, "longBreak"), 4);
    assert.equal(L.finishedInCycle(4, "work"), 0);
  },
  "clock text"() {
    assert.equal(L.clockText(245), "4:05");
    assert.equal(L.clockText(3723), "1:02:03");
    assert.equal(L.clockText(-1), "0:00");
  },
  "a weekly habit done a day early keeps its streak"() {
    const h = L.newHabit(at(2026, 11, 1));
    h.daysOfWeek = [0];
    h.completionDates = [at(2026, 12, 5), at(2026, 12, 13), at(2026, 12, 20)];
    assert.deepEqual(L.streaks(h, at(2026, 12, 24)), { current: 3, longest: 3 });
  },
  "today does not break a streak, a missed day does"() {
    const h = L.newHabit(at(2026, 12, 1)), now = at(2026, 12, 24, 9);
    h.completionDates = [18, 19, 20, 22, 23].map((d) => at(2026, 12, d));
    assert.deepEqual(L.streaks(h, now), { current: 2, longest: 3 });
    h.totalCompletions = 5;
    L.setCompleted(h, true, now, now);
    L.setCompleted(h, true, now, now);
    assert.equal(h.currentStreak, 3);
    assert.equal(h.totalCompletions, 6);
    L.setCompleted(h, false, now, now);
    assert.equal(h.currentStreak, 2);
    assert.equal(h.totalCompletions, 5);
    assert.equal(h.longestStreak, 3);
  },
  "a new habit starts without missed days"() {
    const now = at(2026, 12, 24, 9), days = L.lastSevenDays(L.newHabit(now), now);
    assert.equal(days.filter((d) => d.scheduled).length, 1);
  },
  "reminders"() {
    const now = at(2026, 12, 24, 10, 5), h = L.newHabit(at(2026, 12, 1));
    assert.equal(L.dueReminder(h, now, 900000), null);
    h.notificationsEnabled = true;
    assert.equal(L.dueReminder(h, now, 900000), at(2026, 12, 24, 10));
    assert.equal(L.dueReminder(h, now + 3600000, 900000), null);
    assert.equal(L.dueReminder(h, now - 600000, 900000), null);
    L.setCompleted(h, true, now, now);
    assert.equal(L.dueReminder(h, now, 900000), null);
  },
  "Pomodoro history"() {
    const now = at(2026, 12, 24, 12);
    const s = (day, min, phase = "work") => ({ id: "x", presetId: "p", presetName: "", isCompleted: true, phase, duration: min * 60, startDate: 0, endDate: at(2026, 12, day, 11) });
    const list = [s(24, 25), s(24, 5, "shortBreak"), s(23, 25), s(23, 25), s(21, 25), s(16, 50)];
    const r = L.pomodoroHistory(list, "week", now);
    assert.equal(r.minutes, 100);
    assert.equal(r.change, 100);
    assert.equal(r.breakMinutes, 5);
    assert.equal(r.streak, 2);
    assert.equal(r.best.minutes, 50);
    assert.equal(r.buckets.length, 7);
    assert.equal(r.average, Math.round(100 / 7));
    assert.equal(L.pomodoroHistory(list, "month", now).buckets.length, 30);
    assert.equal(L.pomodoroHistory(list, "year", now).buckets.length, 12);
    assert(L.alreadyRecorded(list, "work", at(2026, 12, 24, 11) + 1500));
    assert(!L.alreadyRecorded(list, "longBreak", at(2026, 12, 24, 11)));
  },
  "habit history"() {
    const now = at(2026, 12, 24, 12), h = L.newHabit(at(2026, 12, 21));
    h.completionDates = [at(2026, 12, 21), at(2026, 12, 24)];
    const r = L.habitHistory([h], "week", now);
    assert.equal(r.total, 2);
    assert.equal(r.rate, 0.5);
    assert.equal(r.change, null);
  },
  "the grid ends with this week and starts on Monday"() {
    const grid = L.gridWeeks(5, at(2026, 12, 24));
    assert.equal(grid.length, 5);
    assert.equal(grid[4][0], at(2026, 12, 21));
    assert(grid.every((week) => week.length === 7 && new Date(week[0]).getDay() === 1));
  },
  "a backup of the phone app can be read"() {
    // The fixture of the Android app's BackupCodecTest, which has the format of the iPhone app.
    const habits = '[{"id":"8F2C1A9E-0B7D-4C1E-9A43-1D2E3F405162","title":"Read","description":"Why","identityStatement":"I am a reader","tinyAction":"One page","cue":"After coffee","reward":"Tea","scheduledTime":786643200,"daysOfWeek":[1,3,5],"ifThenStatement":"","createdAt":786000000.5,"isActive":true,"currentStreak":2,"longestStreak":5,"totalCompletions":9,"completionDates":[786585600,786672000],"addToCalendar":false,"notificationsEnabled":true}]';
    const file = JSON.stringify({ schemaVersion: 1, exportedAt: "2026-12-08T10:00:00Z", files: { "habits.json": Buffer.from(habits).toString("base64") }, settings: { selectedThemeIndex: 2 } });
    const r = L.readBackup(file);
    assert.equal(r.data.habits[0].title, "Read");
    assert.equal(r.data.habits[0].createdAt, Date.UTC(2001, 0, 1) + 786000000500);
    assert.equal(r.settings.selectedThemeIndex, 2);
    assert.equal(r.data.presets, undefined);
  },
  "a backup survives the round trip"() {
    const now = Date.now(), h = L.newHabit(now);
    h.title = "Çay 茶 🌿";
    h.completionDates = [L.startOfDay(now)];
    const data = { habits: [h], presets: [{ id: "P", name: "Kod", workMinutes: 50, breakMinutes: 10, longBreakMinutes: 20, createdAt: now, lastUsedDate: null, completionDates: [] }], sessions: [], stopwatch: [{ id: "S", endDate: now, duration: 12.5 }] };
    const text = L.makeBackup(data, { showDate: true }, now), r = L.readBackup(text);
    assert.deepEqual(r.data.habits[0], h);
    assert.equal(r.data.stopwatch[0].endDate, now);
    assert.match(JSON.parse(text).exportedAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
    // Swift cannot read a null where it expects a value.
    assert(!Buffer.from(JSON.parse(text).files["habits.json"], "base64").toString().includes("null"));
  },
  "bad backups are refused"() {
    const b64 = (t) => Buffer.from(t).toString("base64");
    for (const bad of ["hello", "{}", "null", '{"schemaVersion":2,"files":{}}', '{"schemaVersion":1,"files":{"habits.json":"!!"}}',
      JSON.stringify({ schemaVersion: 1, files: { "habits.json": b64('[{"title":5}]') } }),
      JSON.stringify({ schemaVersion: 1, files: { "pomodoro_presets.json": b64('[{"name":"a","workMinutes":0,"breakMinutes":1,"longBreakMinutes":1}]') } })]) {
      assert.throws(() => L.readBackup(bad), undefined, bad);
    }
  },
  "calendar file"() {
    const h = L.newHabit(at(2026, 12, 1));
    h.title = "Read, write; " + "çok ".repeat(30);
    h.daysOfWeek = [5, 1];
    h.scheduledTime = at(2020, 1, 1, 21, 50);
    const text = L.calendarFile(h, at(2026, 12, 24, 12));
    assert.match(text, /DTSTART:20261225T215000\r\nDTEND:20261225T220500\r\n/);
    assert.match(text, /RRULE:FREQ=WEEKLY;BYDAY=MO,FR;UNTIL=20270228T235900/);
    assert(text.includes("SUMMARY:Read\\, write\\; "));
    assert(text.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  }
};
let failed = 0;
for (const [name, test] of Object.entries(tests)) {
  try { test(); } catch (e) { failed++; console.error("FAIL " + name + "\n  " + e.message); }
}
console.log(`${Object.keys(tests).length - failed} of ${Object.keys(tests).length} passed`);
process.exit(failed ? 1 : 0);
