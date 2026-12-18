/**
 * Калькулятор ипотеки
 */

/**
 * Вычисляет аннуитетный ежемесячный платёж.
 * @param {number} principal - сумма кредита
 * @param {number} annualRatePercent - годовая ставка в процентах
 * @param {number} years - срок кредита в годах
 * @returns {number} ежемесячный платёж (округлён до копеек)
 * @throws {RangeError} если аргументы не числа или отрицательные
 */
function monthlyPayment(principal, annualRatePercent, years) {
  if (!Number.isFinite(principal) || principal < 0) {
    throw new RangeError('principal must be a non-negative number');
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) {
    throw new RangeError('annualRatePercent must be a non-negative number');
  }
  if (!Number.isFinite(years) || years <= 0) {
    throw new RangeError('years must be a positive number');
  }

  const months = years * 12;
  const monthlyRate = annualRatePercent / 100 / 12;

  // Ставка 0%: равная рассрочка
  if (annualRatePercent === 0) {
    return Math.round(principal / months);
  }

  // Аннуитетная формула
  const factor = (monthlyRate * Math.pow(1 + monthlyRate, months)) /
                  (Math.pow(1 + monthlyRate, months) - 1);
  
  return Math.round(principal * factor);
}

/**
 * Вычисляет график погашения кредита.
 * @param {number} principal - сумма кредита
 * @param {number} annualRatePercent - годовая ставка в процентах
 * @param {number} years - срок кредита в годах
 * @returns {Array<{month, payment, interest, principalPart, balance}>}
 * @throws {RangeError} если аргументы не числа или отрицательные
 */
function schedule(principal, annualRatePercent, years) {
  if (!Number.isFinite(principal) || principal < 0) {
    throw new RangeError('principal must be a non-negative number');
  }
  if (!Number.isFinite(annualRatePercent) || annualRatePercent < 0) {
    throw new RangeError('annualRatePercent must be a non-negative number');
  }
  if (!Number.isFinite(years) || years <= 0) {
    throw new RangeError('years must be a positive number');
  }

  const months = years * 12;
  const monthlyRate = annualRatePercent / 100 / 12;
  
  const result = [];
  let balance = principal;

  for (let month = 1; month <= months; month++) {
    // Ставка 0%: равная рассрочка
    if (annualRatePercent === 0) {
      const payment = Math.round(principal / months);
      const interest = 0;
      const principalPart = balance - (month === months ? 0 : payment);

      if (month === months) {
        // Последний месяц: погашаем остаток
        const actualPayment = round(balance);
        balance -= balance;
        
        result.push({ month, payment: actualPayment, interest, principalPart: balance, balance });
      } else {
        balance -= principalPart;
        result.push({ month, payment, interest, principalPart, balance });
      }
    } else {
      // Аннуитетная формула
      const factor = (monthlyRate * Math.pow(1 + monthlyRate, months)) /
                      (Math.pow(1 + monthlyRate, months) - 1);
      
      const payment = round(principal * factor);
      const interest = round(balance * monthlyRate);
      const principalPart = payment - interest;

      // Если остаток малее платежа — это последний месяц
      if (month === months || balance < payment) {
        // Последний месяц: погашаем остаток точно
        const actualPayment = round(balance + interest);
        balance = 0;
        
        result.push({ month, payment: actualPayment, interest, principalPart: actualPayment - interest, balance });
      } else {
        balance -= principalPart;
        result.push({ month, payment, interest, principalPart, balance });
      }
    }
  }

  return result;
}

/**
 * Округление до целых (копеек)
 */
function round(num) {
  return Math.round(num);
}

module.exports = { monthlyPayment, schedule };
