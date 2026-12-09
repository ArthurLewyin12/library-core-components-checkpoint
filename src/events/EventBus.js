import { ensureImplements } from "../utils/ensureImplements.js";
import { Observer } from "../interfaces/index.js";

// Observer pattern (the "subject")
// The services publish events ("item.borrowed", "loan.overdue"...) without knowing who listens.
// The observers subscribe to the events they want.
export class EventBus {
  #observers = new Map();

  subscribe(eventName, observer) {
    ensureImplements(observer, Observer);
    if (!this.#observers.has(eventName)) {
      this.#observers.set(eventName, new Set());
    }
    this.#observers.get(eventName).add(observer);
    // returns a function to unsubscribe easily
    return () => this.unsubscribe(eventName, observer);
  }

  unsubscribe(eventName, observer) {
    this.#observers.get(eventName)?.delete(observer);
  }

  publish(eventName, data) {
    for (const observer of this.#observers.get(eventName) ?? []) {
      observer.update(eventName, data);
    }
  }
}

export const Events = Object.freeze({
  ITEM_ADDED: "item.added",
  MEMBER_REGISTERED: "member.registered",
  ITEM_BORROWED: "item.borrowed",
  ITEM_RETURNED: "item.returned",
  LOAN_OVERDUE: "loan.overdue",
});
