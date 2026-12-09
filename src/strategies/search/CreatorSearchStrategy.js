// Strategy: search by author, director or publisher
export class CreatorSearchStrategy {
  matches(item, query) {
    return item.getCreator().toLowerCase().includes(query.toLowerCase());
  }
}
