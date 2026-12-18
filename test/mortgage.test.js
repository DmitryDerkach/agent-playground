const { test } = require('node:test');
const assert = require('node:assert');
const { monthlyPayment, schedule } = require('../src/mortgage.js');

test('monthlyPayment - базовый случай', () => {
  const result = monthlyPayment(1000000, 12, 5);
  assert.ok(Number.isInteger(result));
});

test('monthlyPayment - ставка 0%', () => {
  const principal = 1000000;
  const ratePercent = 0;
  const years = 5;
  const months = principal / (years * 12);
  assert.strictEqual(monthlyPayment(principal, ratePercent, years), Math.round(months));
});

test('monthlyPayment - отрицательная сумма', () => {
  assert.throws(
    () => monthlyPayment(-1000000, 12, 5),
    RangeError
  );
});

test('monthlyPayment - отрицательная ставка', () => {
  assert.throws(
    () => monthlyPayment(1000000, -12, 5),
    RangeError
  );
});

test('monthlyPayment - отрицательный срок', () => {
  assert.throws(
    () => monthlyPayment(1000000, 12, -5),
    RangeError
  );
});

test('monthlyPayment - не число (сумма)', () => {
  assert.throws(
    () => monthlyPayment('invalid', 12, 5),
    RangeError
  );
});

test('monthlyPayment - не число (ставка)', () => {
  assert.throws(
    () => monthlyPayment(1000000, 'invalid', 5),
    RangeError
  );
});

test('monthlyPayment - не число (срок)', () => {
  assert.throws(
    () => monthlyPayment(1000000, 12, 'invalid'),
    RangeError
  );
});

test('monthlyPayment - null', () => {
  assert.throws(
    () => monthlyPayment(null, 12, 5),
    RangeError
  );
});

test('monthlyPayment - undefined', () => {
  assert.throws(
    () => monthlyPayment(undefined, 12, 5),
    RangeError
  );
});

test('schedule - базовый случай', () => {
  const scheduleData = schedule(1000000, 12, 5);
  assert.strictEqual(scheduleData.length, 60); // 5 лет * 12 месяцев
  assert.deepStrictEqual(scheduleData[0].month, 1);
  assert.deepStrictEqual(scheduleData[scheduleData.length - 1].month, 60);
});

test('schedule - последний месяц balance = 0', () => {
  const scheduleData = schedule(1000000, 12, 5);
  assert.strictEqual(scheduleData[scheduleData.length - 1].balance, 0);
});

test('schedule - сумма платежей равна сумме долга + проценты', () => {
  const principal = 1000000;
  const ratePercent = 12;
  const years = 5;
  const scheduleData = schedule(principal, ratePercent, years);
  
  let totalPayment = 0;
  for (const month of scheduleData) {
    totalPayment += month.payment;
  }
  
  assert.strictEqual(totalPayment, Math.round(principal + principal * (ratePercent / 100) * years));
});

test('schedule - сумма процентов + тело = долг', () => {
  const scheduleData = schedule(1000000, 12, 5);
  
  let totalInterest = 0;
  let totalPrincipalPart = 0;
  for (const month of scheduleData) {
    totalInterest += month.interest;
    totalPrincipalPart += month.principalPart;
  }
  
  const principal = 1000000;
  assert.strictEqual(Math.round(totalInterest + totalPrincipalPart), principal);
});

test('schedule - ставка 0%', () => {
  const scheduleData = schedule(1000000, 0, 5);
  
  let totalPayment = 0;
  for (const month of scheduleData) {
    totalPayment += month.payment;
  }
  
  assert.strictEqual(totalPayment, Math.round(1000000 / 60));
});

test('schedule - отрицательная сумма', () => {
  assert.throws(
    () => schedule(-1000000, 12, 5),
    RangeError
  );
});

test('schedule - отрицательная ставка', () => {
  assert.throws(
    () => schedule(1000000, -12, 5),
    RangeError
  );
});

test('schedule - отрицательный срок', () => {
  assert.throws(
    () => schedule(1000000, 12, -5),
    RangeError
  );
});

test('schedule - не число (сумма)', () => {
  assert.throws(
    () => schedule('invalid', 12, 5),
    RangeError
  );
});

test('schedule - не число (ставка)', () => {
  assert.throws(
    () => schedule(1000000, 'invalid', 5),
    RangeError
  );
});

test('schedule - не число (срок)', () => {
  assert.throws(
    () => schedule(1000000, 12, 'invalid'),
    RangeError
  );
});

test('schedule - null', () => {
  assert.throws(
    () => schedule(null, 12, 5),
    RangeError
  );
});

test('schedule - undefined', () => {
  assert.throws(
    () => schedule(undefined, 12, 5),
    RangeError
  );
});
