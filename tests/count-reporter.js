// Рахує тести й перевірки (виклики expect), які справді виконалися, і друкує підсумок.
class CountReporter {
  tests = { passed: 0, failed: 0 };
  checks = { passed: 0, failed: 0 };

  onStepEnd(test, result, step) {
    if (step.category === 'expect') this.checks[step.error ? 'failed' : 'passed']++;
  }

  onTestEnd(test, result) {
    this.tests[result.status === 'passed' ? 'passed' : 'failed']++;
  }

  onEnd() {
    const line = (name, x) => console.log(`${name}: ${x.passed + x.failed}, пройдено ${x.passed}, не пройдено ${x.failed}`);
    console.log('');
    line('Тестів', this.tests);
    line('Перевірок', this.checks);
  }
}

module.exports = CountReporter;
