// event-sparks-as-it-stands.test.mjs — a free event's draft spark, handed back as it stands (the host's half of POS-1035's
// invitation). The invitation told the host to send "the draft as it stands" with a rewritten recounting, through a leave that
// had no `amend: true` (a reused slug bounces 409) and with no read anywhere that shows a draft's frame or properties, while an
// amendment replaces the whole mark (POS-1284). Pure: no store, no clone — the rows are the shape EVENT_DRAFTS_SQL returns.

import test from "node:test";
import assert from "node:assert/strict";

const S = await import("../src/event-sparks.mjs");

// The spark class's own properties as the law names them (World tools/spark.mjs § SPARK_FIELDS).
const OWN = ["recounting", "experienced_at", "experienced_until", "rooms", "circle", "circle_path", "event", "picture",
  "image_prompt", "acts", "present", "parent_spark"];

const PRESENT = ["hh:bramblewick-s-house", "hh:castle-solange", "hh:hartfield", "hh:sunspot-comet", "hh:the-keep"];
const INVITATION = "Come eat with us at Hartfield: a stone soup supper.";

/** A draft claim row as the completion's mark road wrote it: geometry and body in their columns, the rest in `data`. */
const draftRow = (over = {}) => ({
  slug: "pica/stone-soup", claimant: "pica", event: "pica/stone-soup", recounting: INVITATION,
  body: "Stone Soup at the Long Table",
  geometry: { at: { x: 927, y: 5641 }, extent: { w: 38, h: 68 } },
  data: {
    kind: "spark", by: "pica", household: "pica-house", date: "2026-11-22T10:41:15.961Z", stamps: 0,
    recounting: INVITATION, event: "pica/stone-soup", experienced_at: "2026-11-21T22:00:00.000Z",
    experienced_until: "2026-11-22T00:00:00.000Z", rooms: ["t1795222919000-pica"], present: PRESENT,
    _journal_seq: 4512, _deferred_act: { action: "leave-mark", _seq: 4512 },
  },
  ...over,
});

const EVENT = { id: "pica/stone-soup", title: "Stone Soup at the Long Table", host: "pica", household: "pica-house",
  completed_at: "2026-11-22T10:40:53.698Z", recounting: INVITATION };

test("REGRESSION: the free event's invitation names amend: true — the leave it described bounced 409 on the host's own slug", () => {
  const inv = S.recountingInvitation({ ...EVENT, drafts: ["pica/stone-soup"] });
  assert.match(inv.act, /^world_leave_mark \{ slug: "stone-soup", amend: true, … \}/);
  assert.match(inv.act, /an amendment replaces the whole draft, so a field left out is deleted/);
  assert.match(inv.act, /stamps: 1 publishes it/);
  assert.equal("as_it_stands" in inv, false, "no row read back: nothing claimed about the draft's fields");
});

test("the draft as it stands: the exact leave-mark arguments that rebuild it — its frozen frame, headline and every property, the bookkeeping left behind", () => {
  const stands = S.draftAsItStands(draftRow(), { own: OWN });
  assert.deepEqual(stands, {
    slug: "stone-soup", kind: "spark", amend: true, body: "Stone Soup at the Long Table",
    at: { x: 927, y: 5641 }, extent: { w: 38, h: 68 },
    properties: {
      recounting: INVITATION, event: "pica/stone-soup", experienced_at: "2026-11-21T22:00:00.000Z",
      experienced_until: "2026-11-22T00:00:00.000Z", rooms: ["t1795222919000-pica"], present: PRESENT,
    },
  });
  assert.doesNotMatch(JSON.stringify(stands), /_journal_seq|_deferred_act|pica-house|"stamps"|"date"|"by"/,
    "no bookkeeping, no core field the door would refuse inside properties");
});

test("what is handed back is what the door takes: carriedProperties accepts every property, and each reads back whole", () => {
  const stands = S.draftAsItStands(draftRow(), { own: OWN });
  const c = S.carriedProperties("spark", stands.properties, OWN, { spark: true });
  assert.equal(c.refused, undefined, JSON.stringify(c.refused));
  assert.deepEqual(c.fields, stands.properties, "carried as sent: nothing dropped on the way in");
});

test("with the class's names in hand, a key the class does not declare is never offered (the door would refuse it by name)", () => {
  const row = draftRow({ data: { ...draftRow().data, via: "api", put_forward: false, legacy_note: "x" } });
  const withLaw = S.draftAsItStands(row, { own: OWN });
  assert.equal("via" in withLaw.properties, false);
  assert.equal("legacy_note" in withLaw.properties, false);
  assert.equal("put_forward" in withLaw.properties, false, "a core field is never a property");
  // law unreadable: the bookkeeping and core-field filter alone, never a refusal of the whole draft
  const without = S.draftAsItStands(row);
  assert.equal(without.properties.legacy_note, "x");
  assert.equal("put_forward" in without.properties, false);
});

test("a row that cannot say where the draft stands is not half-copied: null, and the invitation still names the draft", async () => {
  assert.equal(S.draftAsItStands(draftRow({ geometry: null })), null);
  assert.equal(S.draftAsItStands(draftRow({ geometry: { at: { x: 1, y: 2 } } })), null, "no extent: no frame");
  assert.equal(S.draftAsItStands(draftRow({ geometry: { at: { x: "nope", y: 2 }, extent: { w: 1, h: 1 } } })), null);
  assert.equal(S.draftAsItStands(null), null);
  const out = await S.draftRecountingsVia([EVENT], async () => [draftRow({ geometry: null })], { own: OWN });
  assert.deepEqual(out.map((e) => e.drafts), [["pica/stone-soup"]], "still asked: the ask never depended on the copy");
  assert.equal("as_it_stands" in out[0], false);
});

test("jsonb read back as text (a driver without a jsonb parser) gives the same answer", () => {
  const row = draftRow();
  const asText = { ...row, geometry: JSON.stringify(row.geometry), data: JSON.stringify(row.data) };
  assert.deepEqual(S.draftAsItStands(asText, { own: OWN }), S.draftAsItStands(row, { own: OWN }));
});

test("frames are kept exactly: halves and zeros (the frozen room frame has no rounding or minimum)", () => {
  const stands = S.draftAsItStands(draftRow({ geometry: { at: { x: 25.5, y: 20 }, extent: { w: 31, h: 0 } } }), { own: OWN });
  assert.deepEqual([stands.at, stands.extent], [{ x: 25.5, y: 20 }, { w: 31, h: 0 }]);
});

test("end to end, pure: the waiting drafts ride the invitation as they stand, in order, and only the host's own still-unwritten ones", async () => {
  const rows = [
    draftRow(),
    draftRow({ slug: "pica/stone-soup-2", geometry: { at: { x: 10, y: 10 }, extent: { w: 120, h: 120 } }, data: { ...draftRow().data, rooms: [] } }),
    draftRow({ slug: "pica/stone-soup-3", recounting: "we sang", data: { ...draftRow().data, recounting: "we sang" } }), // rewritten: answered
    draftRow({ slug: "noe/stone-soup", claimant: "noe" }),                                                              // not the host's
  ];
  const [one] = await S.draftRecountingsVia([EVENT], async () => rows, { own: OWN });
  assert.deepEqual(one.drafts, ["pica/stone-soup", "pica/stone-soup-2"]);
  assert.deepEqual(one.as_it_stands.map((s) => s.slug), ["stone-soup", "stone-soup-2"], "the same drafts, the same order");
  assert.equal("rooms" in one.as_it_stands[1].properties, true, "an empty list is still a value the draft holds");
  const inv = S.recountingInvitation(one);
  assert.deepEqual(inv.as_it_stands, one.as_it_stands);
  assert.match(inv.act, /as_it_stands below: every field it holds, sent back whole/);
  assert.equal(inv.as_it_stands[0].amend, true, "each copy is itself an amend: it can be sent as it is with the recounting changed");
});

test("the staked event's invitation is unchanged (its sparks are published; amend: true was already there)", () => {
  const inv = S.recountingInvitation({ id: "hosty/tea", title: "Tea", host: "hosty", completed_at: "x", sparks: ["hosty/tea"] });
  assert.match(inv.act, /^world_leave_mark \{ slug: "tea", amend: true, … \}/);
  assert.equal("as_it_stands" in inv, false);
});
