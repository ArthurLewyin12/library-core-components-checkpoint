// Demo of the library: a scenario over a few weeks, with a fake clock to move the time forward
import { createLibrary } from "./container.js";
import { createFakeClock } from "./utils/clock.js";
import { formatDate } from "./utils/dateUtils.js";
import { CreatorSearchStrategy } from "./strategies/search/CreatorSearchStrategy.js";
import { TypeSearchStrategy } from "./strategies/search/TypeSearchStrategy.js";

const clock = createFakeClock("2026-12-01T10:00:00Z");
const { catalogService, memberService, loanService, auditLog } = createLibrary({ clock });

function title(text) {
  console.log(`\n=== ${text} (${formatDate(clock.now())}) ===`);
}

function tryTo(action) {
  try {
    action();
  } catch (error) {
    console.log(`Refused: ${error.message}`);
  }
}

title("Add items with the ItemFactory");
const cleanCode = catalogService.addItem("book", { title: "Clean Code", year: 2008, author: "Robert C. Martin", isbn: "978-0132350884" });
const patterns = catalogService.addItem("book", { title: "Design Patterns", year: 1994, author: "Erich Gamma", isbn: "978-0201633610" });
const matrix = catalogService.addItem("dvd", { title: "The Matrix", year: 1999, director: "Lana and Lilly Wachowski", minutes: 136 });
const magazine = catalogService.addItem("magazine", { title: "Science & Vie", year: 2026, publisher: "Reworld Media", issue: 1300 });
for (const item of catalogService.getAvailableItems()) {
  console.log(`${item.id} ${item} - loan: ${item.getLoanDays()} days`);
}
tryTo(() => catalogService.addItem("vinyl", { title: "Thriller", year: 1982 }));

title("Search with different strategies");
console.log("title contains 'design':", catalogService.search("design").map((i) => i.title));
console.log("author/director 'wachowski':", catalogService.search("wachowski", new CreatorSearchStrategy()).map((i) => i.title));
console.log("type 'book':", catalogService.search("book", new TypeSearchStrategy()).map((i) => i.title));

title("Register members with the MemberFactory");
const kofi = memberService.register("student", { name: "Kofi Mensah", email: "kofi@school.com" });
const ines = memberService.register("standard", { name: "Ines Bamba", email: "ines@mail.com" });
const mrSow = memberService.register("staff", { name: "Ibrahima Sow", email: "i.sow@library.com" });
for (const member of [kofi, ines, mrSow]) {
  console.log(`${member.id} ${member} - max ${member.maxItems} items, fine: ${loanService.getFineStrategy(member).describe()}`);
}

title("Borrow (the EmailNotifier observer sends a confirmation)");
loanService.borrow(kofi.id, cleanCode.id);
loanService.borrow(ines.id, matrix.id);
loanService.borrow(mrSow.id, magazine.id);
tryTo(() => loanService.borrow(ines.id, cleanCode.id));

clock.advanceDays(10);
title("10 days later: overdue check");
loanService.checkOverdueLoans();

clock.advanceDays(20);
title("20 more days: overdue check");
loanService.checkOverdueLoans();

title("Returns: the fine depends on the type of member (Strategy)");
for (const item of [matrix, cleanCode, magazine]) {
  const { loan, daysLate, fine } = loanService.returnItem(item.id);
  console.log(`${loan.member.name} returned "${item.title}": ${daysLate} day(s) late, fine ${fine.toFixed(2)}`);
}

title("A member with an unpaid fine can't borrow");
tryTo(() => loanService.borrow(ines.id, patterns.id));
memberService.payFines(ines.id, ines.unpaidFines);
loanService.borrow(ines.id, patterns.id);
console.log(`After paying, ${ines.name} borrowed "${patterns.title}"`);

title("Audit log (the second observer)");
for (const entry of auditLog.getEntries()) {
  console.log(`${formatDate(entry.at)}  ${entry.event.padEnd(18)} ${entry.summary}`);
}
