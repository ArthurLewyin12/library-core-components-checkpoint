import { ensureImplements } from "../utils/ensureImplements.js";
import { Repository } from "../interfaces/index.js";
import { Events } from "../events/EventBus.js";

export class MemberService {
  #memberRepository;
  #memberFactory;
  #nextId;
  #eventBus;

  constructor({ memberRepository, memberFactory, idGenerator, eventBus }) {
    this.#memberRepository = ensureImplements(memberRepository, Repository);
    this.#memberFactory = memberFactory;
    this.#nextId = idGenerator;
    this.#eventBus = eventBus;
  }

  register(type, { name, email }) {
    const member = this.#memberFactory.create(type, { id: this.#nextId(), name, email });
    this.#memberRepository.save(member);
    this.#eventBus.publish(Events.MEMBER_REGISTERED, { member });
    return member;
  }

  getMember(id) {
    const member = this.#memberRepository.findById(id);
    if (!member) {
      throw new Error(`No member with the id ${id}`);
    }
    return member;
  }

  payFines(id, amount) {
    const member = this.getMember(id);
    member.payFines(amount);
    return member.unpaidFines;
  }
}
