/**
 * Калькулятор ипотеки
 * @module mortgage
 */

/**
 * Вычисляет аннуитетный ежемесячный платёж
 * @param {number} principal - Сумма кредита (основная сумма)
 * @param {number} annualRatePercent - Годовая ставка в процентах
 * @param {number} years - Срок кредита в годах
 * @returns {number} Ежемесячный платёж, округлённый до копеек
 * @throws {RangeError} Если аргументы не являются числами или отрицательны
 */
function monthlyPayment(principal, annualRatePercent, years) {
  // Проверка типов и диапазонов
  if (typeof principal !== 'number' || !isFinite(principal)) {
    throw new RangeError('principal must be a finite number');
  }
  if (typeof annualRatePercent !== 'number' || !isFinite(annualRatePercent)) {
    throw new RangeError('annualRatePercent must be a finite number');
  }
  if (typeof years !== 'number' || !isFinite(years)) {
    throw new RangeError('years must be a finite number');
  }
  if (principal < 0 || annualRatePercent < 0 || years <= 0) {
    throw new RangeError('Values cannot be negative or zero for years');
  }

  // Перевод ставки в месячную десятичную дробь
  const monthlyRate = annualRatePercent / 100 / 12;
  const months = years * 12;

  // Специальный случай: ставка 0%
  if (annualRatePercent === 0) {
    return Math.round(principal / months);
  }

  // Формула аннуитетного платежа: A = P * r * (1 + r)^n / ((1 + r)^n - 1)
  const factor = Math.pow(1 + monthlyRate, months);
  const payment = principal * monthlyRate * factor / (factor - 1);

  return Math.round(payment);
}

/**
 * Генерирует график платежей по месяцам
 * @param {number} principal - Сумма кредита
 * @param {number} annualRatePercent - Годовая ставка в процентах
 * @param {number} years - Срок кредита в годах
 * @returns {Array<{month, payment, interest, principalPart, balance}>} Массив по месяцам
 * @throws {RangeError} Если аргументы не являются числами или отрицательны
 */
function schedule(principal, annualRatePercent, years) {
  // Проверка типов и диапазонов (та же что и в monthlyPayment)
  if (typeof principal !== 'number' || !isFinite(principal)) {
    throw new RangeError('principal must be a finite number');
  }
  if (typeof annualRatePercent !== 'number' || !isFinite(annualRatePercent)) {
    throw new RangeError('annualRatePercent must be a finite number');
  }
  if (typeof years !== 'number' || !isFinite(years)) {
    throw new RangeError('years must be a finite number');
  }
  if (principal < 0 || annualRatePercent < 0 || years <= 0) {
    throw new RangeError('Values cannot be negative or zero for years');
  }

  const monthlyRate = annualRatePercent / 100 / 12;
  const months = years * 12;
  const schedule = [];

  // Вычисляем ежемесячный платёж (без округления для точных вычислений)
  if (annualRatePercent === 0) {
    const monthlyPaymentPlain = principal / months;
    for (let month = 1; month <= months; month++) {
      const payment = Math.round(monthlyPaymentPlain); // Округляем только для записи
      const interest = 0;
      const principalPart = payment;
      const balance = month === months ? 0 : Math.max(0, principal - principalPart * (month - 1));
      
      schedule.push({
        month,
        payment,
        interest: 0,
        principalPart,
        balance
      });
    }
    return schedule;
  }

  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyPaymentPlain = principal * monthlyRate * factor / (factor - 1);

  let balance = principal;

  for (let month = 1; month <= months; month++) {
    // Процентная часть за месяц (без округления)
    const interest = balance * monthlyRate;
    // Основная часть платежа
    const principalPart = monthlyPaymentPlain - interest;
    // Новый баланс
    balance -= principalPart;

    // Округляем до копеец
    schedule.push({
      month,
      payment: Math.round(monthlyPaymentPlain),
      interest: Math.round(interest),
      principalPart: Math.round(principalPart),
      balance: Math.max(0, Math.round(balance))
    });

    // В последнем месяце гарантированно обнуляем баланс
    if (month === months) {
      schedule[months - 1].balance = 0;
      schedule[months - 1].principalPart = balance + schedule[months - 1].interest;
      schedule[months - 1].payment = principalPart + interest;
      // Пересчитываем округленные значения для последнего месяца
      schedule[months - 1] = {
        month,
        payment: Math.round(principalPart + interest),
        interest: Math.round(interest),
        principalPart: Math.round(principalPart),
        balance: 0
      };
    }
  }

  // Корректировка последнего месяца для точного нулевого баланса
  const lastMonth = schedule[months - 1];
  if (lastMonth.balance !== 0) {
    lastMonth.payment += Math.abs(lastMonth.balance);
    lastMonth.principalPart += Math.abs(lastMonth.balance);
    lastMonth.balance = 0;
  }

  return schedule;
}

module.exports = {
  monthlyPayment,
  schedule
};
