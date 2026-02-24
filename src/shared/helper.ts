import { format, formatDistanceToNow } from "date-fns";

export {
  ageCalculator,
  capitalize,
  ellipsize,
  isToday,
  safelyFormattedDistanceToNow,
  safelyFormatDate,
  tempCtoF,
};

/** calculate the difference between the two dates, the result
 * will be in days, months, and years, if no today date is provided
 * the current date is used to calculate the age
 */
function dateDiff(dateOfBirth: Date) {
  const today = new Date();
  if (dateOfBirth > today) {
    throw new Error("Date of birth cannot be in the future");
  }
  let daysDiff = today.getDate() - dateOfBirth.getDate();
  if (daysDiff < 0) {
    // update the month to be 1 less
    today.setMonth(today.getMonth() - 1);
    // add the number of days in the previous month to the daysDiff
    daysDiff += new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0
    ).getDate();
  }

  let monthDiff = today.getMonth() - dateOfBirth.getMonth();
  if (monthDiff < 0) {
    monthDiff += 12;
    today.setFullYear(today.getFullYear() - 1);
  }

  const yearDiff = today.getFullYear() - dateOfBirth.getFullYear();
  return { years: yearDiff, months: monthDiff, days: daysDiff + 1 };
}

// TODO: Add unit tests for ageCalculator and dateDiff
// There are currently no tests covering these functions, which are used in
// multiple places and must handle edge cases (e.g. leap years, month
// boundaries). Please add unit tests to ensure correctness across all
// scenarios.

// • File to test: src/shared/helper.ts (lines 43–53)
// • Suggested test cases:
// – Birth dates on leap days
// – Same-day births (0 y 0 m d)
// – Month/year boundaries (e.g. 31 Jan → 1 Feb)
// – Negative or invalid dates (error handling)

function ageCalculator(dateOfBirth: string) {
  const { years, months, days } = dateDiff(new Date(dateOfBirth));

  if (years > 0) {
    return `${years} y`;
  } else if (months > 0) {
    return `${months} m`;
  } else {
    return `${days} d`;
  }
}

function capitalize(str?: string) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function isToday(date: string | Date) {
  let compareTo: Date;
  if (typeof date === "string") {
    compareTo = new Date(date);
  } else {
    compareTo = date;
  }
  const today = new Date();
  return compareTo.toDateString() === today.toDateString();
}

function ellipsize(str: string, maxLength: number) {
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}...`;
}

/**
 * Safely format a date to a string using formatDistanceToNow of date-fns
 * If the date is invalid, the fallback is returned
 */
function safelyFormattedDistanceToNow(
  date: Date | string | undefined,
  fallback = "Unknown",
  options: Parameters<typeof formatDistanceToNow>[1] = { addSuffix: true }
): string {
  if (!date) return fallback;

  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (dateObj instanceof Date && !isNaN(dateObj.getTime())) {
    return formatDistanceToNow(dateObj, options);
  }

  return fallback;
}

function safelyFormatDate(
  date: Date | string | undefined,
  formatStr = "dd MMM yyyy",
  fallback = "Unknown"
) {
  if (!date) return fallback;

  const dateObj = typeof date === "string" ? new Date(date) : date;

  if (dateObj instanceof Date && !isNaN(dateObj.getTime())) {
    return format(dateObj, formatStr);
  }

  return fallback;
}

/**
 * Convert temperature from Celsius to Fahrenheit
 */
function tempCtoF(tempC: number) {
  return ((tempC * 9) / 5 + 32).toFixed(1);
}
