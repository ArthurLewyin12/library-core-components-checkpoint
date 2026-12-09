import { test } from "node:test";
import assert from "node:assert/strict";
import { StandardFineStrategy } from "../src/strategies/fine/StandardFineStrategy.js";
import { StudentFineStrategy } from "../src/strategies/fine/StudentFineStrategy.js";
import { NoFineStrategy } from "../src/strategies/fine/NoFineStrategy.js";
import { TitleSearchStrategy } from "../src/strategies/search/TitleSearchStrategy.js";
import { CreatorSearchStrategy } from "../src/strategies/search/CreatorSearchStrategy.js";
import { Book } from "../src/models/Book.js";

test("fine strategies", () => {
  assert.equal(new StandardFineStrategy().calculate(10), 5);
  assert.equal(new StandardFineStrategy(1).calculate(10), 10);
  assert.equal(new StudentFineStrategy().calculate(4), 1);
  assert.equal(new StudentFineStrategy().calculate(100), 5); // capped
  assert.equal(new NoFineStrategy().calculate(100), 0);
});

test("search strategies", () => {
  const book = new Book({ id: "I1", title: "Clean Code", year: 2008, author: "Robert C. Martin", isbn: "1" });
  assert.ok(new TitleSearchStrategy().matches(book, "clean"));
  assert.ok(!new TitleSearchStrategy().matches(book, "martin"));
  assert.ok(new CreatorSearchStrategy().matches(book, "martin"));
});
