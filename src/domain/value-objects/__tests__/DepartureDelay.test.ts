import { DepartureDelay } from '../DepartureDelay';

describe('Value Object: DepartureDelay', () => {
  it('klasyfikuje opóźnienie <= 0 oraz brak danych jako ON_TIME ("Na czas") bez animacji', () => {
    for (const value of [0, -45, null, undefined]) {
      expect(new DepartureDelay(value).severity).toBe('ON_TIME');
    }
    const zero = new DepartureDelay(0);
    expect(zero.formattedText).toBe('Na czas');
    expect(zero.shouldAnimate).toBe(false);
    expect(zero.isDelayed()).toBe(false);
  });

  it('klasyfikuje opóźnienia poniżej 120s jako MINOR z formatem w sekundach', () => {
    expect(new DepartureDelay(30).formattedText).toBe('+30s');
    const almost = new DepartureDelay(119);
    expect(almost.formattedText).toBe('+119s');
    expect(almost.severity).toBe('MINOR');
    expect(almost.shouldAnimate).toBe(false);
    expect(almost.isDelayed()).toBe(true);
  });

  it('klasyfikuje opóźnienia >= 120s jako MAJOR, zaokrągla minuty w dół i wymusza animację', () => {
    const threshold = new DepartureDelay(120);
    expect(threshold.severity).toBe('MAJOR');
    expect(threshold.formattedText).toBe('+2 min');
    expect(threshold.shouldAnimate).toBe(true);
    expect(new DepartureDelay(179).formattedText).toBe('+2 min');
    expect(new DepartureDelay(180).formattedText).toBe('+3 min');
  });

  it('porównuje poprawnie obiekty za pomocą equals()', () => {
    expect(new DepartureDelay(90).equals(new DepartureDelay(90))).toBe(true);
    expect(new DepartureDelay(90).equals(new DepartureDelay(120))).toBe(false);
    expect(new DepartureDelay(90).equals(null as unknown as DepartureDelay)).toBe(false);
  });
});
