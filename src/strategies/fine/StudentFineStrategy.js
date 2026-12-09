// Strategy: students pay a lower price per day, and the fine can't go over a maximum
export class StudentFineStrategy {
  constructor(pricePerDay = 0.25, maxFine = 5) {
    this.pricePerDay = pricePerDay;
    this.maxFine = maxFine;
  }

  calculate(daysLate) {
    return Math.min(daysLate * this.pricePerDay, this.maxFine);
  }

  describe() {
    return `${this.pricePerDay.toFixed(2)} per day, max ${this.maxFine.toFixed(2)}`;
  }
}
