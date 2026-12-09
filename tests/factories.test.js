import { test } from "node:test";
import assert from "node:assert/strict";
import { ItemFactory } from "../src/factories/ItemFactory.js";
import { MemberFactory } from "../src/factories/MemberFactory.js";
import { LibraryItem } from "../src/models/LibraryItem.js";
import { Book } from "../src/models/Book.js";
import { Dvd } from "../src/models/Dvd.js";

test("ItemFactory creates the right class for each type", () => {
  const factory = new ItemFactory();
  const book = factory.create("book", { id: "I1", title: "Clean Code", year: 2008, author: "R. Martin", isbn: "1" });
  const dvd = factory.create("dvd", { id: "I2", title: "Matrix", year: 1999, director: "Wachowski", minutes: 136 });
  assert.ok(book instanceof Book);
  assert.ok(dvd instanceof Dvd);
  assert.equal(book.getLoanDays(), 21);
  assert.equal(dvd.getLoanDays(), 7);
});

test("ItemFactory refuses an unknown type", () => {
  assert.throws(() => new ItemFactory().create("vinyl", {}), /Unknown item type "vinyl"/);
});

test("a new type can be registered without changing the factory", () => {
  class AudioBook extends LibraryItem {
    getType() { return "AudioBook"; }
    getLoanDays() { return 14; }
    getCreator() { return "narrator"; }
  }
  const factory = new ItemFactory();
  factory.register("audiobook", (data) => new AudioBook(data));
  const item = factory.create("audiobook", { id: "I9", title: "Dune", year: 2020 });
  assert.equal(item.getType(), "AudioBook");
  assert.ok(factory.getTypes().includes("audiobook"));
});

test("LibraryItem is abstract", () => {
  assert.throws(() => new LibraryItem({ id: "I1", title: "x", year: 2000 }), /abstract/);
});

test("MemberFactory gives the rules of each type", () => {
  const factory = new MemberFactory();
  assert.equal(factory.create("student", { id: "M1", name: "A", email: "a@a.com" }).maxItems, 3);
  assert.equal(factory.create("staff", { id: "M2", name: "B", email: "b@b.com" }).maxItems, 10);
  assert.throws(() => factory.create("vip", { id: "M3", name: "C", email: "c@c.com" }), /Unknown member type/);
});
