import { requireString, requireEmail, requireOneOf, requirePositiveInteger } from "../utils/validators.js";

export const MemberType = Object.freeze({
  STUDENT: "student",
  STANDARD: "standard",
  STAFF: "staff",
});

// A member of the library. The rules (max items) are given by the MemberFactory.
export class Member {
  #unpaidFines = 0;

  constructor({ id, name, email, type, maxItems }) {
    this.id = requireString(id, "id");
    this.name = requireString(name, "name");
    this.email = requireEmail(email);
    this.type = requireOneOf(type, Object.values(MemberType), "type");
    this.maxItems = requirePositiveInteger(maxItems, "maxItems");
  }

  get unpaidFines() {
    return this.#unpaidFines;
  }

  addFine(amount) {
    this.#unpaidFines += amount;
  }

  payFines(amount) {
    this.#unpaidFines = Math.max(0, this.#unpaidFines - amount);
  }

  toString() {
    return `${this.name} (${this.type})`;
  }
}
