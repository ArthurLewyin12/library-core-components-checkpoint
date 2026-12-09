// Composition root: the only place where the objects are created and connected together.
// The services receive their dependencies here (dependency injection), they never create them.
// To change something (a database instead of memory, another fine rule...), we only change this file.
import { InMemoryRepository } from "./repositories/InMemoryRepository.js";
import { ItemFactory } from "./factories/ItemFactory.js";
import { MemberFactory } from "./factories/MemberFactory.js";
import { EventBus, Events } from "./events/EventBus.js";
import { EmailNotifier } from "./events/EmailNotifier.js";
import { AuditLog } from "./events/AuditLog.js";
import { StandardFineStrategy } from "./strategies/fine/StandardFineStrategy.js";
import { StudentFineStrategy } from "./strategies/fine/StudentFineStrategy.js";
import { NoFineStrategy } from "./strategies/fine/NoFineStrategy.js";
import { TitleSearchStrategy } from "./strategies/search/TitleSearchStrategy.js";
import { CatalogService } from "./services/CatalogService.js";
import { MemberService } from "./services/MemberService.js";
import { LoanService } from "./services/LoanService.js";
import { createIdGenerator } from "./utils/idGenerator.js";
import { createLogger } from "./utils/logger.js";
import { systemClock } from "./utils/clock.js";

export function createLibrary({ clock = systemClock, logger = createLogger("library") } = {}) {
  const itemRepository = new InMemoryRepository();
  const memberRepository = new InMemoryRepository();
  const loanRepository = new InMemoryRepository();
  const eventBus = new EventBus();

  // observers
  const emailNotifier = new EmailNotifier({ logger });
  const auditLog = new AuditLog({ clock });
  eventBus.subscribe(Events.ITEM_BORROWED, emailNotifier);
  eventBus.subscribe(Events.ITEM_RETURNED, emailNotifier);
  eventBus.subscribe(Events.LOAN_OVERDUE, emailNotifier);
  for (const eventName of Object.values(Events)) {
    eventBus.subscribe(eventName, auditLog);
  }

  const catalogService = new CatalogService({
    itemRepository,
    itemFactory: new ItemFactory(),
    idGenerator: createIdGenerator("I"),
    eventBus,
    defaultSearch: new TitleSearchStrategy(),
  });

  const memberService = new MemberService({
    memberRepository,
    memberFactory: new MemberFactory(),
    idGenerator: createIdGenerator("M"),
    eventBus,
  });

  const loanService = new LoanService({
    itemRepository,
    memberRepository,
    loanRepository,
    fineStrategies: {
      student: new StudentFineStrategy(),
      standard: new StandardFineStrategy(),
      staff: new NoFineStrategy(),
    },
    eventBus,
    clock,
    idGenerator: createIdGenerator("L"),
  });

  return { catalogService, memberService, loanService, eventBus, auditLog };
}
