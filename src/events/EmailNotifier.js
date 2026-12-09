import { Events } from "./EventBus.js";
import { formatDate } from "../utils/dateUtils.js";

// Observer: sends the emails to the members (here it only writes them with the logger)
export class EmailNotifier {
  constructor({ logger }) {
    this.logger = logger;
  }

  update(eventName, data) {
    switch (eventName) {
      case Events.ITEM_BORROWED:
        this.#send(data.loan.member, `You borrowed ${data.loan.item}, return it before ${formatDate(data.loan.dueDate)}.`);
        break;
      case Events.LOAN_OVERDUE:
        this.#send(data.loan.member, `${data.loan.item} is ${data.daysLate} day(s) late, please return it.`);
        break;
      case Events.ITEM_RETURNED:
        if (data.fine > 0) {
          this.#send(data.loan.member, `Thanks for returning ${data.loan.item}. Fine to pay: ${data.fine.toFixed(2)}.`);
        }
        break;
      default:
        break;
    }
  }

  #send(member, text) {
    this.logger.info(`email to ${member.email}: ${text}`);
  }
}
