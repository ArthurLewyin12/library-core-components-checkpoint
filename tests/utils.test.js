import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, daysBetween, formatDate } from "../src/utils/dateUtils.js";
import { createIdGenerator } from "../src/utils/idGenerator.js";
import { requireEmail, requirePositiveInteger } from "../src/utils/validators.js";
import { ensureImplements } from "../src/utils/ensureImplements.js";
import { Repository } from "../src/interfaces/index.js";
import { InMemoryRepository } from "../src/repositories/InMemoryRepository.js";

test("addDays and daysBetween", () => {
  const start = new Date("2026-12-01T00:00:00Z");
  const end = addDays(start, 10);
  assert.equal(formatDate(end), "2026-12-11");
  assert.equal(daysBetween(start, end), 10);
  assert.equal(daysBetween(end, start), 0); // never negative
});

test("each id generator has its own counter", () => {
  const books = createIdGenerator("B");
  const members = createIdGenerator("M");
  assert.equal(books(), "B1");
  assert.equal(books(), "B2");
  assert.equal(members(), "M1");
});

test("validators refuse wrong values", () => {
  assert.throws(() => requireEmail("not-an-email"), /not a valid email/);
  assert.throws(() => requirePositiveInteger(-3, "year"), /positive integer/);
  assert.equal(requireEmail(" a@b.com "), "a@b.com");
});

test("ensureImplements accepts a real repository and refuses an incomplete object", () => {
  assert.doesNotThrow(() => ensureImplements(new InMemoryRepository(), Repository));
  assert.throws(
    () => ensureImplements({ save() {}, findAll() {} }, Repository),
    /doesn't implement Repository: missing findById, delete/
  );
});
