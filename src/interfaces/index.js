// The "interfaces" of the project.
// Each one is a name and a list of methods. ensureImplements() checks that an object has them.
// They are documented with JSDoc so we know what each method receives and returns.

/**
 * Stores objects that have an "id".
 * save(entity): void
 * findById(id): entity | undefined
 * findAll(): entity[]
 * delete(id): boolean
 */
export const Repository = {
  name: "Repository",
  methods: ["save", "findById", "findAll", "delete"],
};

/**
 * Calculates the fine of a late loan (Strategy pattern).
 * calculate(daysLate: number): number
 * describe(): string
 */
export const FineStrategy = {
  name: "FineStrategy",
  methods: ["calculate", "describe"],
};

/**
 * Decides if an item matches a search (Strategy pattern).
 * matches(item, query: string): boolean
 */
export const SearchStrategy = {
  name: "SearchStrategy",
  methods: ["matches"],
};

/**
 * Receives the events of the library (Observer pattern).
 * update(eventName: string, data: object): void
 */
export const Observer = {
  name: "Observer",
  methods: ["update"],
};

/**
 * Gives the current date.
 * now(): Date
 */
export const Clock = {
  name: "Clock",
  methods: ["now"],
};
