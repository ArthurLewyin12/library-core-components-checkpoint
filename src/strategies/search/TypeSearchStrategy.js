// Strategy: all the items of one type ("book", "dvd", "magazine")
export class TypeSearchStrategy {
  matches(item, query) {
    return item.getType().toLowerCase() === query.toLowerCase();
  }
}
