import { Member, MemberType } from "../models/Member.js";

// The rules of each type of member are in one place
const RULES = {
  [MemberType.STUDENT]: { maxItems: 3 },
  [MemberType.STANDARD]: { maxItems: 5 },
  [MemberType.STAFF]: { maxItems: 10 },
};

// Factory pattern: creates a member with the right rules for their type
export class MemberFactory {
  create(type, { id, name, email }) {
    const rules = RULES[type];
    if (!rules) {
      throw new Error(`Unknown member type "${type}"`);
    }
    return new Member({ id, name, email, type, maxItems: rules.maxItems });
  }
}
