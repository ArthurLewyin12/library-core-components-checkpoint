import { addDays } from "../utils/dateUtils.js";

// One loan: which member borrowed which item, and the dates
export class Loan {
  constructor({ id, item, member, borrowedAt }) {
    this.id = id;
    this.item = item;
    this.member = member;
    this.borrowedAt = borrowedAt;
    this.dueDate = addDays(borrowedAt, item.getLoanDays());
    this.returnedAt = null;
    this.overdueNotified = false;
  }

  isActive() {
    return this.returnedAt === null;
  }

  isOverdue(today) {
    return this.isActive() && today > this.dueDate;
  }
}
