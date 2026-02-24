/**
 * @module service_helper
 *
 * This module contains helper functions which are used across
 * the application, at both api level as well as in front-end components.
 */

// TODO: Better to have this be provided by the backend instead of hardcoding
// it here
const CONSULTABLE_STATUSES = [
  "waiting for doctor",
  "doctor review",
  "consultation ongoing",
  "prescription being prepared",
];

/**
 * This function checks if the current status of the visit is such that
 * a consultation can be conducted. It does a case insensitive check.
 *
 * @param currentStatus - The current status of the visit
 * @returns true if the visit can be consulted, false otherwise
 */
export function canConsult(currentStatus: string): boolean {
  if (!currentStatus) return false;
  return CONSULTABLE_STATUSES.includes(currentStatus.toLowerCase());
}
