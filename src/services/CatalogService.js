import { ensureImplements } from "../utils/ensureImplements.js";
import { Repository, SearchStrategy } from "../interfaces/index.js";
import { Events } from "../events/EventBus.js";

// Adds items to the catalog and searches them.
// Everything it needs is given in the constructor (dependency injection).
export class CatalogService {
  #itemRepository;
  #itemFactory;
  #nextId;
  #eventBus;
  #defaultSearch;

  constructor({ itemRepository, itemFactory, idGenerator, eventBus, defaultSearch }) {
    this.#itemRepository = ensureImplements(itemRepository, Repository);
    this.#itemFactory = itemFactory;
    this.#nextId = idGenerator;
    this.#eventBus = eventBus;
    this.#defaultSearch = ensureImplements(defaultSearch, SearchStrategy);
  }

  addItem(type, data) {
    const item = this.#itemFactory.create(type, { ...data, id: this.#nextId() });
    this.#itemRepository.save(item);
    this.#eventBus.publish(Events.ITEM_ADDED, { item });
    return item;
  }

  // Strategy pattern: the way to search can be changed for each call
  search(query, strategy = this.#defaultSearch) {
    ensureImplements(strategy, SearchStrategy);
    return this.#itemRepository.findAll().filter((item) => strategy.matches(item, query));
  }

  getAvailableItems() {
    return this.#itemRepository.findAll().filter((item) => item.isAvailable());
  }
}
