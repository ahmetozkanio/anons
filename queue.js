// Group links connect adjacent campaigns by ID. A missing link uses the global interval.
const CampaignQueue = (() => {
  const maxGap = 86400;
  const edge = (links, from, to) => links.find(link => link.from === from && link.to === to);
  const validTone = tone => Number.isInteger(tone) && tone >= 0 && tone < 3;
  // Older saved campaigns used their position as their color; freeze that color once.
  function assignTones(entries) {
    let changed = false;
    entries.forEach((item, index) => {
      if (validTone(item.tone)) return;
      item.tone = index % 3;
      changed = true;
    });
    return changed;
  }
  function nextTone(entries) {
    const counts = [0, 0, 0];
    for (const item of entries) if (validTone(item.tone)) counts[item.tone]++;
    return counts.indexOf(Math.min(...counts));
  }
  function normalize(entries, links = []) {
    if (!Array.isArray(links)) return [];
    const candidates = links.filter(link => link && typeof link === "object");
    return entries.slice(1).flatMap((item, index) => {
      const link = edge(candidates, entries[index].id, item.id);
      return link && Number.isInteger(link.seconds) && link.seconds >= 0 && link.seconds <= maxGap
        ? [{ from: link.from, to: link.to, seconds: link.seconds }] : [];
    });
  }
  function setLink(entries, links, from, to, seconds) {
    return normalize(entries, [
      ...links.filter(link => link.from !== from || link.to !== to),
      ...(seconds === null ? [] : [{ from, to, seconds }]),
    ]);
  }
  function bounds(entries, links, index) {
    let start = index, end = index;
    while (start > 0 && edge(links, entries[start - 1].id, entries[start].id)) start--;
    while (end < entries.length - 1 && edge(links, entries[end].id, entries[end + 1].id)) end++;
    return { start, end };
  }
  const groupColors = 6;
  const validGroupTone = tone => Number.isInteger(tone) && tone >= 0 && tone < groupColors;
  // Resolve names, colors and collapsed state by member IDs, independent of ordering.
  // On a split, the largest surviving part keeps the metadata (first on a tie).
  // On a merge, the existing group with the largest overlap supplies the metadata.
  function groupRecords(entries, links, previous = [], newId = () => crypto.randomUUID()) {
    const groups = [];
    for (let i = 0; i < entries.length;) {
      const { end } = bounds(entries, links, i);
      if (end > i) groups.push({ members: entries.slice(i, end + 1).map(item => item.id) });
      i = end + 1;
    }
    const old = Array.isArray(previous) ? previous.filter(g => g && typeof g.id === "string" && Array.isArray(g.members)) : [];
    const candidates = [];
    groups.forEach((group, index) => {
      old.forEach((record, prior) => {
        const overlap = group.members.filter(id => record.members.includes(id)).length;
        if (overlap) candidates.push({ index, prior, overlap });
      });
    });
    candidates.sort((a, b) => b.overlap - a.overlap || a.index - b.index || a.prior - b.prior);
    const chosen = new Map(), used = new Set();
    for (const { index, prior } of candidates) {
      if (chosen.has(index) || used.has(old[prior].id)) continue;
      chosen.set(index, old[prior]);
      used.add(old[prior].id);
    }
    // Reserve surviving colors before assigning colors to new or migrated groups.
    const toneCounts = Array(groupColors).fill(0);
    for (const record of chosen.values()) if (validGroupTone(record.tone)) toneCounts[record.tone]++;
    return groups.map(({ members }, index) => {
      const record = chosen.get(index);
      let tone = record?.tone;
      if (!validGroupTone(tone)) {
        tone = toneCounts.indexOf(Math.min(...toneCounts));
        toneCounts[tone]++;
      }
      return {
        id: record?.id ?? newId(), members,
        name: typeof record?.name === "string" ? record.name : "",
        collapsed: record?.collapsed === true, tone,
      };
    });
  }
  function detach(entries, links, id) {
    const index = entries.findIndex(item => item.id === id);
    if (index < 0) return { entries, links };
    const group = bounds(entries, links, index);
    if (group.start === group.end) return { entries, links };
    const members = entries.slice(group.start, group.end + 1);
    const gaps = members.slice(1).map((item, i) => edge(links, members[i].id, item.id).seconds);
    const position = index - group.start;
    const [item] = members.splice(position, 1);
    // Preserve the following member's interval when an interior member is removed.
    gaps.splice(Math.max(0, position - 1), 1);
    const result = entries.slice();
    result.splice(group.start, group.end - group.start + 1, ...members, item);
    const removed = new Set(entries.slice(group.start, group.end + 1).map(e => e.id));
    const nextLinks = links.filter(link => !removed.has(link.from) && !removed.has(link.to));
    gaps.forEach((seconds, i) => nextLinks.push({ from: members[i].id, to: members[i + 1].id, seconds }));
    return { entries: result, links: normalize(result, nextLinks) };
  }
  function move(entries, links, id, target) {
    const source = entries.findIndex(item => item.id === id);
    if (source < 0 || target < 0 || target >= entries.length) return entries;
    const a = bounds(entries, links, source), b = bounds(entries, links, target);
    if (a.start === b.start) return entries;
    const result = entries.slice();
    const block = result.splice(a.start, a.end - a.start + 1);
    const index = a.start < b.start ? b.end + 1 - block.length : b.start;
    result.splice(index, 0, ...block);
    return result;
  }
  function moveItem(entries, links, id, target) {
    const source = entries.findIndex(item => item.id === id);
    const unchanged = { entries, links };
    if (source < 0 || target < 0 || target >= entries.length || source === target) return unchanged;
    const blocks = [];
    for (let i = 0; i < entries.length;) {
      const { end } = bounds(entries, links, i);
      const items = entries.slice(i, end + 1);
      const gaps = items.slice(1).map((item, n) => edge(links, items[n].id, item.id).seconds);
      blocks.push({ items, gaps, start: i, end });
      i = end + 1;
    }
    const from = blocks.find(b => source >= b.start && source <= b.end);
    const to = blocks.find(b => target >= b.start && target <= b.end);
    const oldIndex = source - from.start;
    const [item] = from.items.splice(oldIndex, 1);
    if (from === to) {
      // Group intervals belong to the positions between announcements, not the titles.
      from.items.splice(target - from.start, 0, item);
    } else {
      // Remove only the vacated incoming gap (or first gap if the first member moved).
      from.gaps.splice(Math.max(0, oldIndex - 1), 1);
      if (to.items.length === 1) {
        // Dropping on an independent campaign keeps both independent.
        blocks.splice(blocks.indexOf(to) + Number(source < target), 0, { items: [item], gaps: [] });
      } else {
        const position = target - to.start + Number(source < target);
        to.items.splice(position, 0, item);
        // A new group member adds an immediate transition. Existing intervals remain.
        to.gaps.splice(Math.max(0, position - 1), 0, 0);
      }
    }
    return {
      entries: blocks.flatMap(b => b.items),
      links: blocks.flatMap(b => b.gaps.map((seconds, i) => ({
        from: b.items[i].id, to: b.items[i + 1].id, seconds,
      }))),
    };
  }
  function transition(entries, links, from, to, globalSeconds) {
    // No group edge across the end of the queue. Skipped members do not consume time;
    // the next eligible member uses its own incoming link, if it is in the same group.
    const a = entries.findIndex(item => item.id === from);
    const b = entries.findIndex(item => item.id === to);
    if (a < 0 || b <= a || b > bounds(entries, links, a).end)
      return { seconds: globalSeconds, linked: false };
    return { seconds: edge(links, entries[b - 1].id, to).seconds, linked: true };
  }
  function next(entries, links, lastId, lastStartedAt, now, globalSeconds, eligible) {
    const start = entries.findIndex(item => item.id === lastId) + 1;
    for (const item of entries.slice(start).concat(entries.slice(0, start))) {
      const change = lastId ? transition(entries, links, lastId, item.id, globalSeconds) : { seconds: 0, linked: false };
      const due = lastId ? lastStartedAt + change.seconds * 1000 : now;
      if (eligible(item, new Date(Math.max(now, due)))) return { item, due, ...change };
    }
    return null;
  }
  return { assignTones, nextTone, edge, normalize, setLink, bounds, groupRecords, detach, move, moveItem, transition, next };
})();
