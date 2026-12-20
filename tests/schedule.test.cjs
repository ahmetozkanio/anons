const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const html = fs.readFileSync(require("node:path").join(__dirname, "../index.html"), "utf8");
const elements = { allDay: {}, timeWindow: {}, from: { value: "10:00" }, to: { value: "18:00" } };
const { isAllDay, showTimeWindow, eligible } = vm.runInNewContext(
  html.slice(html.indexOf("      function isAllDay("), html.indexOf("      function loadEditor(")) +
  html.slice(html.indexOf("      function eligible("), html.indexOf("      function pauseCampaignQueue(")) +
  "\n({isAllDay, showTimeWindow, eligible})", { $: id => elements[id] }
);
const at = (hours, minutes = 0) => new Date(2026, 11, 21, hours, minutes);
const campaign = { enabled: true, from: "10:00", to: "18:00" };

test("new and legacy full-day campaigns default to all day, explicit custom hours are preserved", () => {
  assert.match(html, /allDay: true,\s*from: "00:00"/);
  assert.equal(isAllDay({from: "00:00", to: "23:59"}), true);
  assert.equal(isAllDay(campaign), false);
  assert.equal(isAllDay({...campaign, allDay: true}), true);
  assert.equal(isAllDay({from: "00:00", to: "23:59", allDay: false}), false);
});

test("all day hides and disables time fields while retaining custom hours", () => {
  showTimeWindow(true);
  assert.equal(elements.timeWindow.hidden, true);
  assert.equal(elements.from.disabled, true);
  assert.equal(elements.to.disabled, true);
  showTimeWindow(false);
  assert.equal(elements.timeWindow.hidden, false);
  assert.equal(elements.from.disabled, false);
  assert.equal(elements.to.disabled, false);
  assert.equal(elements.from.value, "10:00");
  assert.equal(elements.to.value, "18:00");
});

test("all-day ignores time bounds but respects dates and enabled state", () => {
  assert.equal(eligible({...campaign, allDay: true}, at(2)), true);
  assert.equal(eligible({...campaign, allDay: true}, at(23, 59)), true);
  assert.equal(eligible({...campaign, allDay: true, dateFrom: "2026-12-22"}, at(12)), false);
  assert.equal(eligible({...campaign, allDay: true, dateTo: "2026-12-20"}, at(12)), false);
  assert.equal(eligible({...campaign, allDay: true, enabled: false}, at(12)), false);
});

test("custom and overnight schedules retain their original behavior", () => {
  assert.equal(eligible(campaign, at(9, 59)), false);
  assert.equal(eligible(campaign, at(10)), true);
  assert.equal(eligible(campaign, at(18)), true);
  assert.equal(eligible(campaign, at(18, 1)), false);
  const overnight = {...campaign, allDay: false, from: "22:00", to: "06:00"};
  assert.equal(eligible(overnight, at(2)), true);
  assert.equal(eligible(overnight, at(12)), false);
  assert.equal(eligible(overnight, at(23)), true);
});
