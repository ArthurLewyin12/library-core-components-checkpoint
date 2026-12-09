import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { LoanService } from "../src/services/LoanService.js";
import { InMemoryRepository } from "../src/repositories/InMemoryRepository.js";
import { EventBus, Events } from "../src/events/EventBus.js";
import { MemberFactory } from "../src/factories/MemberFactory.js";
import { Book } from "../src/models/Book.js";
import { Dvd } from "../src/models/Dvd.js";
import { StandardFineStrategy } from "../src/strategies/fine/StandardFineStrategy.js";
import { NoFineStrategy } from "../src/strategies/fine/NoFineStrategy.js";
import { createFakeClock } from "../src/utils/clock.js";
import { createIdGenerator } from "../src/utils/idGenerator.js";

// Thanks to dependency injection, the test builds the LoanService with what it wants:
// a fake clock to move the time, a spy observer, and simple fine strategies.
let clock, items, members, bus, events, service, student, book, dvd;

beforeEach(() => {
  clock = createFakeClock("2026-12-01T10:00:00Z");
  items = new InMemoryRepository();
  members = new InMemoryRepository();
  bus = new EventBus();
  events = [];
  const spy = { update: (eventName) => events.push(eventName) };
  Object.values(Events).forEach((e) => bus.subscribe(e, spy));

  service = new LoanService({
    itemRepository: items,
    memberRepository: members,
    loanRepository: new InMemoryRepository(),
    fineStrategies: { student: new StandardFineStrategy(1), standard: new StandardFineStrategy(1), staff: new NoFineStrategy() },
    eventBus: bus,
    clock,
    idGenerator: createIdGenerator("L"),
  });

  student = new MemberFactory().create("student", { id: "M1", name: "Kofi", email: "kofi@a.com" });
  members.save(student);
  book = new Book({ id: "I1", title: "Clean Code", year: 2008, author: "R. Martin", isbn: "1" });
  dvd = new Dvd({ id: "I2", title: "Matrix", year: 1999, director: "Wachowski", minutes: 136 });
  items.save(book);
  items.save(dvd);
});

test("borrow sets the due date from the item and publishes an event", () => {
  const loan = service.borrow("M1", "I2");
  assert.equal(loan.dueDate.toISOString().slice(0, 10), "2026-12-08"); // DVD: 7 days
  assert.equal(dvd.isAvailable(), false);
  assert.deepEqual(events, [Events.ITEM_BORROWED]);
});

test("an item can't be borrowed twice", () => {
  service.borrow("M1", "I1");
  assert.throws(() => service.borrow("M1", "I1"), /not available/);
});

test("a student can't borrow more than 3 items", () => {
  for (let i = 3; i <= 5; i++) {
    items.save(new Book({ id: `I${i}`, title: `Book ${i}`, year: 2000, author: "x", isbn: `${i}` }));
  }
  service.borrow("M1", "I1");
  service.borrow("M1", "I3");
  service.borrow("M1", "I4");
  assert.throws(() => service.borrow("M1", "I5"), /already has 3 items/);
});

test("overdue loans are published only once", () => {
  service.borrow("M1", "I2");
  clock.advanceDays(10);
  assert.equal(service.checkOverdueLoans().length, 1);
  service.checkOverdueLoans();
  assert.equal(events.filter((e) => e === Events.LOAN_OVERDUE).length, 1);
});

test("the fine uses the strategy of the member type", () => {
  service.borrow("M1", "I2");
  clock.advanceDays(10); // due after 7 days -> 3 days late
  const { daysLate, fine } = service.returnItem("I2");
  assert.equal(daysLate, 3);
  assert.equal(fine, 3);
  assert.equal(student.unpaidFines, 3);
  assert.equal(dvd.isAvailable(), true);
  assert.throws(() => service.borrow("M1", "I1"), /must pay/);
});

test("the constructor refuses a dependency that doesn't respect its interface", () => {
  assert.throws(
    () => new LoanService({ itemRepository: {}, memberRepository: members, loanRepository: members, fineStrategies: {}, eventBus: bus, clock, idGenerator: () => "L1" }),
    /doesn't implement Repository/
  );
});
