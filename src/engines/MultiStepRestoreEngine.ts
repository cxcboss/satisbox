export class MultiStepRestoreEngine {
  index = 0;
  constructor(public steps: string[]) {}
  get current() {
    return this.steps[this.index];
  }
  advance(expected: number) {
    if (expected !== this.index || this.index >= this.steps.length)
      return false;
    this.index++;
    return true;
  }
  get complete() {
    return this.index === this.steps.length;
  }
}
