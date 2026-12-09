// Strategy: a fixed price per day late
export class StandardFineStrategy {
  constructor(pricePerDay = 0.5) {
    this.pricePerDay = pricePerDay;
  }

  calculate(daysLate) {
    return daysLate * this.pricePerDay;
  }

  describe() {
    return `${this.pricePerDay.toFixed(2)} per day`;
  }
}
