# Library Management System - Core Components (JS)

The core components of a library management system, written in JavaScript (Node.js) with ES modules. The library lends books, DVDs and magazines to members (students, standard members and staff), calculates the fines and sends notifications.

The goal is not a full app with an interface, but well separated and reusable components, with the Factory, Strategy and Observer patterns, interface-like abstractions and dependency injection.

No external package is needed.

## Run it

```bash
npm start   # runs the demo (src/index.js)
npm test    # runs the tests with node:test (20 tests)
```

Node.js 18 or more is needed (ES modules and `node --test`).

## Project structure

```
src/
  interfaces/index.js          the "interfaces": Repository, FineStrategy, SearchStrategy, Observer, Clock
  utils/                       reusable utility modules
    ensureImplements.js          checks that an object respects an interface
    validators.js                requireString, requireEmail, requirePositiveInteger...
    dateUtils.js                 addDays, daysBetween, formatDate
    idGenerator.js               createIdGenerator("B") -> B1, B2...
    logger.js                    createLogger(prefix, output)
    clock.js                     real clock and fake clock
  models/                      LibraryItem (abstract), Book, Dvd, Magazine, Member, Loan
  factories/                   ItemFactory, MemberFactory           (Factory)
  strategies/
    fine/                        Standard, Student and NoFine         (Strategy)
    search/                      Title, Creator and Type search       (Strategy)
  events/                      EventBus, EmailNotifier, AuditLog    (Observer)
  repositories/                InMemoryRepository
  services/                    CatalogService, MemberService, LoanService
  container.js                 creates and connects everything (dependency injection)
  index.js                     demo
tests/                         tests of the utils, factories, strategies, event bus and loan service
```

Each file has one job and exports what the other files need with `export`. The other files get it with `import`.

## 1. ES modules

- `"type": "module"` in `package.json`, so Node reads the files as ES modules
- every file uses `import` / `export` (no `require`)
- the imports have the `.js` extension, it's mandatory with ES modules in Node
- private fields (`#status`, `#items`...) keep the data of each class hidden

## 2. Design patterns

### Factory

- `ItemFactory.create("book", data)` returns a `Book`, `"dvd"` a `Dvd`, `"magazine"` a `Magazine`
- `CatalogService` only uses the factory, it never imports `Book`, `Dvd` or `Magazine`
- New types can be added with `register()` without changing the factory (open/closed principle). The tests add an `AudioBook` this way
- `MemberFactory.create("student", data)` creates a member with the rules of their type (3 items for a student, 5 for a standard member, 10 for the staff)

```js
const factory = new ItemFactory();
factory.register("audiobook", (data) => new AudioBook(data));
const item = factory.create("audiobook", { id: "I9", title: "Dune", year: 2020 });
```

### Strategy

Two places use strategies:

- **Fines**: the fine of a late return depends on the type of member
  - `StandardFineStrategy`: 0.50 per day
  - `StudentFineStrategy`: 0.25 per day, maximum 5
  - `NoFineStrategy`: no fine for the staff
  - `LoanService` receives a strategy per member type and calls `strategy.calculate(daysLate)` without knowing which one it is
- **Search**: `catalogService.search(query, strategy)` can search by title (default), by author/director/publisher, or by type

```js
catalogService.search("design");                                // by title
catalogService.search("wachowski", new CreatorSearchStrategy()); // by director
catalogService.search("book", new TypeSearchStrategy());         // all the books
```

To add a new rule (for example a weekend discount), we write a new class with `calculate()` and `describe()`, nothing else changes.

### Observer

- `EventBus` is the subject. The services publish events: `item.added`, `member.registered`, `item.borrowed`, `item.returned`, `loan.overdue`
- The observers subscribe to the events they want and receive them in `update(eventName, data)`:
  - `EmailNotifier`: sends the emails (borrow confirmation, overdue reminder, fine to pay). Here it only writes them in the console with the logger
  - `AuditLog`: keeps the history of everything
- The services don't know who listens. We can add an SMS notifier or statistics without touching them
- `subscribe()` returns a function to unsubscribe

## 3. Reusable utility modules

The `utils/` folder contains small functions that don't depend on the library, so they could be used in another project:

- `validators.js`: checks the data in the models (`requireEmail`, `requirePositiveInteger`...)
- `dateUtils.js`: due dates and days late
- `idGenerator.js`: an id generator with its own counter (a closure)
- `logger.js`: a logger where the output is injected (console by default)
- `clock.js`: the real clock and a fake clock to simulate time
- `ensureImplements.js`: the interface check (next part)

## 4. Interface-like abstractions

JavaScript has no `interface`, so I used two things:

- **Interface definitions** in `src/interfaces/index.js`: a name and the list of methods, documented with JSDoc

  ```js
  export const Repository = {
    name: "Repository",
    methods: ["save", "findById", "findAll", "delete"],
  };
  ```

  `ensureImplements(object, Repository)` checks that the object has all the methods (duck typing). The services call it in their constructor, so a wrong dependency is refused right away with a clear message:

  ```
  TypeError: Object doesn't implement Repository: missing findById, delete
  ```

- **An abstract class**: `LibraryItem` can't be created directly (`new.target` check), and its subclasses must implement `getType()`, `getLoanDays()` and `getCreator()`

## 5. Dependency injection

- The services never create what they use: they receive it in their constructor (repositories, factory, strategies, event bus, clock, id generator)

  ```js
  const loanService = new LoanService({
    itemRepository, memberRepository, loanRepository,
    fineStrategies: { student: new StudentFineStrategy(), standard: new StandardFineStrategy(), staff: new NoFineStrategy() },
    eventBus, clock, idGenerator: createIdGenerator("L"),
  });
  ```

- `container.js` is the only place where everything is created and connected (composition root). To use a database instead of memory, we would only change this file
- The services don't call `new Date()`, they ask the injected `clock`. In the demo and the tests, a fake clock lets us move 10 or 20 days forward to test the overdue loans and the fines
- In the tests, `LoanService` is built with a fake clock, a spy observer and simple strategies, so each rule can be tested alone

## The rules of the library

- Loan duration depends on the item: book 21 days, DVD 7 days, magazine 3 days
- Max items at the same time: student 3, standard 5, staff 10
- An item can't be borrowed twice
- A member with an unpaid fine can't borrow
- The overdue reminder is sent once per loan

## Demo output (part)

```
=== Search with different strategies (2026-12-01) ===
title contains 'design': [ 'Design Patterns' ]
author/director 'wachowski': [ 'The Matrix' ]
type 'book': [ 'Clean Code', 'Design Patterns' ]

=== Register members with the MemberFactory (2026-12-01) ===
M1 Kofi Mensah (student) - max 3 items, fine: 0.25 per day, max 5.00
M2 Ines Bamba (standard) - max 5 items, fine: 0.50 per day
M3 Ibrahima Sow (staff) - max 10 items, fine: no fine

=== 10 days later: overdue check (2026-12-11) ===
[library] email to ines@mail.com: DVD "The Matrix" (1999) is 3 day(s) late, please return it.
[library] email to i.sow@library.com: Magazine "Science & Vie" (2026) is 7 day(s) late, please return it.

=== Returns: the fine depends on the type of member (Strategy) (2026-12-31) ===
Ines Bamba returned "The Matrix": 23 day(s) late, fine 11.50
Kofi Mensah returned "Clean Code": 9 day(s) late, fine 2.25
Ibrahima Sow returned "Science & Vie": 27 day(s) late, fine 0.00

=== A member with an unpaid fine can't borrow (2026-12-31) ===
Refused: Ines Bamba must pay 11.50 of fines first
```

## Tests

```
# tests 20
# pass 20
# fail 0
```

- `utils.test.js`: dates, id generator, validators, `ensureImplements`
- `factories.test.js`: the right class for each type, unknown type, new type with `register()`, abstract class
- `strategies.test.js`: the fine and search strategies
- `eventBus.test.js`: subscribe, unsubscribe, object without `update()`
- `loanService.test.js`: due date, double borrow, max items, overdue published once, fine by strategy, wrong dependency refused
