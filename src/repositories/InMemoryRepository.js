// Implements the Repository interface with a Map in memory.
// A SQL or MongoDB repository with the same 4 methods could replace it,
// and the services would not change (they only know the interface).
export class InMemoryRepository {
  #items = new Map();

  save(entity) {
    this.#items.set(entity.id, entity);
  }

  findById(id) {
    return this.#items.get(id);
  }

  findAll() {
    return [...this.#items.values()];
  }

  delete(id) {
    return this.#items.delete(id);
  }
}
