import { RouteNumber } from '../RouteNumber';

describe('Value Object: RouteNumber', () => {
  it('usuwa prefiksy operatora TRISTAR (>= 10000)', () => {
    expect(new RouteNumber(10177).value).toBe('177');
    expect(new RouteNumber('10169').value).toBe('169');
    expect(new RouteNumber(20210).value).toBe('210');
  });

  it('pozostawia bez zmian standardowe identyfikatory numeryczne (< 10000)', () => {
    expect(new RouteNumber(2).value).toBe('2');
    expect(new RouteNumber('6').value).toBe('6');
    expect(new RouteNumber(199).value).toBe('199');
  });

  it('normalizuje linie alfanumeryczne do wielkich liter i wykrywa linie nocne', () => {
    const n1 = new RouteNumber('n1');
    expect(n1.value).toBe('N1');
    expect(n1.isNightLine()).toBe(true);

    expect(new RouteNumber('N14').value).toBe('N14');
    expect(new RouteNumber('N14').isNightLine()).toBe(true);

    const t1 = new RouteNumber('t1');
    expect(t1.value).toBe('T1');
    expect(t1.isNightLine()).toBe(false);
  });

  it('zwraca bezpieczny znak zapytania dla brakujących lub pustych danych', () => {
    expect(new RouteNumber(null).value).toBe('?');
    expect(new RouteNumber(undefined).value).toBe('?');
    expect(new RouteNumber('').value).toBe('?');
    expect(new RouteNumber('   ').value).toBe('?');
  });

  it('porównuje poprawnie dwa obiekty po wartości (Value Equality)', () => {
    const a = new RouteNumber(10177);
    expect(a.equals(new RouteNumber('177'))).toBe(true);
    expect(a.equals(new RouteNumber(12))).toBe(false);
    expect(a.equals(null as unknown as RouteNumber)).toBe(false);
  });

  it('jest niemutowalny', () => {
    const route = new RouteNumber(10177);
    expect(Object.isFrozen(route)).toBe(true);
    expect(route.toString()).toBe('177');
  });
});
