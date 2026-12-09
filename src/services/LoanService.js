import { ensureImplements } from "../utils/ensureImplements.js";
import { Repository, FineStrategy, Clock } from "../interfaces/index.js";
import { daysBetween } from "../utils/dateUtils.js";
import { Loan } from "../models/Loan.js";
import { Events } from "../events/EventBus.js";

// Borrow, return and overdue check.
// All the dependencies are injected, so in the tests we can give a fake clock,
// fake repositories or other fine strategies.
export class LoanService {
  #items;
  #members;
  #loans;
  #fineStrategies;
  #eventBus;
  #clock;
  #nextId;

  constructor({ itemRepository, memberRepository, loanRepository, fineStrategies, eventBus, clock, idGenerator }) {
    this.#items = ensureImplements(itemRepository, Repository);
    this.#members = ensureImplements(memberRepository, Repository);
    this.#loans = ensureImplements(loanRepository, Repository);
    this.#clock = ensureImplements(clock, Clock);
    // one fine strategy per type of member: { student: ..., standard: ..., staff: ... }
    for (const strategy of Object.values(fineStrategies)) {
      ensureImplements(strategy, FineStrategy);
    }
    this.#fineStrategies = fineStrategies;
    this.#eventBus = eventBus;
    this.#nextId = idGenerator;
  }

  borrow(memberId, itemId) {
    const member = this.#findMember(memberId);
    const item = this.#findItem(itemId);

    if (member.unpaidFines > 0) {
      throw new Error(`${member.name} must pay ${member.unpaidFines.toFixed(2)} of fines first`);
    }
    if (this.getActiveLoans(memberId).length >= member.maxItems) {
      throw new Error(`${member.name} already has ${member.maxItems} items (maximum for a ${member.type})`);
    }
    if (!item.isAvailable()) {
      throw new Error(`${item} is not available`);
    }

    item.markBorrowed();
    const loan = new Loan({ id: this.#nextId(), item, member, borrowedAt: this.#clock.now() });
    this.#loans.save(loan);
    this.#eventBus.publish(Events.ITEM_BORROWED, { loan });
    return loan;
  }

  returnItem(itemId) {
    const loan = this.#loans.findAll().find((l) => l.item.id === itemId && l.isActive());
    if (!loan) {
      throw new Error(`The item ${itemId} is not borrowed`);
    }

    const now = this.#clock.now();
    const daysLate = daysBetween(loan.dueDate, now);
    // Strategy pattern: the fine depends on the type of member
    const fine = this.getFineStrategy(loan.member).calculate(daysLate);

    loan.returnedAt = now;
    loan.item.markReturned();
    if (fine > 0) {
      loan.member.addFine(fine);
    }

    this.#eventBus.publish(Events.ITEM_RETURNED, { loan, daysLate, fine });
    return { loan, daysLate, fine };
  }

  // to be called every day: publishes an event for each new overdue loan
  checkOverdueLoans() {
    const now = this.#clock.now();
    const overdue = this.#loans.findAll().filter((loan) => loan.isOverdue(now));

    for (const loan of overdue.filter((l) => !l.overdueNotified)) {
      loan.overdueNotified = true;
      this.#eventBus.publish(Events.LOAN_OVERDUE, { loan, daysLate: daysBetween(loan.dueDate, now) });
    }
    return overdue;
  }

  getActiveLoans(memberId) {
    return this.#loans.findAll().filter((loan) => loan.member.id === memberId && loan.isActive());
  }

  getFineStrategy(member) {
    const strategy = this.#fineStrategies[member.type];
    if (!strategy) {
      throw new Error(`No fine strategy for the member type "${member.type}"`);
    }
    return strategy;
  }

  #findMember(id) {
    const member = this.#members.findById(id);
    if (!member) throw new Error(`No member with the id ${id}`);
    return member;
  }

  #findItem(id) {
    const item = this.#items.findById(id);
    if (!item) throw new Error(`No item with the id ${id}`);
    return item;
  }
}
