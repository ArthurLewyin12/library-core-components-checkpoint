// Strategy: search in the title (not case sensitive)
export class TitleSearchStrategy {
  matches(item, query) {
    return item.title.toLowerCase().includes(query.toLowerCase());
  }
}
