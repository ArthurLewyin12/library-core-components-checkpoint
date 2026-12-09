// Observer: keeps a history of everything that happened in the library
export class AuditLog {
  #entries = [];

  constructor({ clock }) {
    this.clock = clock;
  }

  update(eventName, data) {
    this.#entries.push({ at: this.clock.now(), event: eventName, summary: summarize(eventName, data) });
  }

  getEntries() {
    return [...this.#entries];
  }
}

function summarize(eventName, data) {
  if (data.loan) return `${data.loan.member.name} - ${data.loan.item.title}`;
  if (data.item) return data.item.title;
  if (data.member) return data.member.name;
  return eventName;
}
