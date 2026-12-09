// Strategy: no fine (for the staff of the library)
export class NoFineStrategy {
  calculate() {
    return 0;
  }

  describe() {
    return "no fine";
  }
}
