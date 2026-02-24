/**
 * @module useComplaint
 * This module provides complaint management functionality following the useAllergies pattern:
 * 1. complaintExtractor: Creates working complaints from API data
 * 2. useComplaints: Simple hook for form submission handling
 * 3. useComplaintsForm: Main hook for form state and operations
 * 4. validations: Consolidated validation logic
 * 5. WorkingComplaint: Type definition for working complaint data (used by components)
 *
 * The refactored implementation follows the cleaner patterns from useAllergies
 * with better separation of concerns, error handling, and state management.
 */
import { useCallback, useState } from "react";
import cloneDeep from "lodash.clonedeep";
import isEqual from "lodash.isequal";

import { safelyFormattedDistanceToNow } from "shared/helper";

import type { VisitResponse } from "data/api";
import { useVisit } from "./VisitProvider";

/**
 * Base complaint type from API response
 */
type Complaint = VisitResponse["visit"]["complaints"][number];

/**
 * Working complaint type used during editing process
 * Tracks both original and new values to detect changes
 */
export type WorkingComplaint = Omit<Complaint, "id" | "complaintId"> & {
  /**
   * The id represents the PatientComplaint id (relationship between patient and complaint).
   * For new complaints added by the doctor, this uses the 'new-{Date.now()}' pattern.
   * For existing complaints from the backend, this is the PatientComplaint id.
   */
  id: number | string;
  /**
   * The complaintId represents the actual complaint id from the database.
   * For API complaints, this corresponds to the complaint's database id.
   * For custom complaints added by the doctor, this also uses the 'new-{Date.now()}' pattern.
   */
  complaintId?: number | string;
  // New fields for tracking changes and errors
  deleted: boolean;
  newStartDate?: string;
  error: Partial<Record<keyof WorkingComplaint, string>>;
};

/**
 * Converts backend complaints data to the working format used in forms
 * Initializes tracking fields and error state
 */
export function complaintExtractor(
  data: readonly Complaint[] = []
): WorkingComplaint[] {
  return data.map((complaint) => {
    const clonedComplaint = cloneDeep(complaint) as WorkingComplaint;
    return {
      ...clonedComplaint,
      id: complaint.id || `new-${Date.now()}`,
      deleted: false,
      newStartDate: undefined,
      error: {},
    };
  });
}

/**
 * Main hook for complaints management
 *
 * This is the top-level hook that handles form submission.
 * Follows the same minimal pattern as useAllergies. This
 * allow for the submission logic to be handled at a higher level
 * optionally, eg. at screen level or context etc if required.
 *
 * Typical usage:
 * ```
 * const { formSubmitHandler } = useComplaints();
 * ```
 */
export function useComplaints() {
  const { updateSubmissionData } = useVisit();

  /**
   * Handler for when form changes are submitted
   * Updates the main complaints state with edited values
   */
  const formSubmitHandler = useCallback(
    (complaints: WorkingComplaint[]) => {
      updateSubmissionData("workingComplaints", complaints);
    },
    [updateSubmissionData]
  );

  return {
    formSubmitHandler,
  };
}

/**
 * Hook for managing the complaints form state
 *
 * This hook:
 * 1. Creates a working copy of complaints (stored in context through
 *  submissionData) for editing
 * 2. Manages form validation and error states
 * 3. Provides methods for modifying complaints
 *
 * It works together with useComplaints, but focuses on the editing experience.
 *
 * Typical usage:
 * ```
 * const { formComplaints, updateComplaint, addNewComplaint, checkValidations } = useComplaintsForm();
 * ```
 */
export function useComplaintsForm() {
  const { submissionData } = useVisit();
  const complaints = submissionData.current.workingComplaints;
  const [formComplaints, setFormComplaints] = useState(complaints);

  /**
   * Updates the start date of a complaint at the given index
   *
   * @param index Array index of the complaint to update
   * @param val New start date
   */
  const updateComplaint = useCallback((index: number, val: string) => {
    setFormComplaints((old) => {
      const newArr = [...old];
      newArr[index] = {
        ...old[index],
        newStartDate: val,
        // Recalculate duration if startDate changes
        duration:
          safelyFormattedDistanceToNow(val, "Unknown", {
            addSuffix: false,
          }) || "Unknown",
      };
      return newArr;
    });
  }, []);

  /**
   * Toggles the deleted state of a complaint or removes it entirely
   * New complaints (added by doctor) are removed completely
   * Existing complaints are marked as deleted
   *
   * @param index Array index of the complaint to toggle/remove
   */
  const toggleDelete = useCallback((index: number) => {
    setFormComplaints((old) => {
      const newArr = [...old];
      if (validations.isAdded(newArr[index])) {
        // Remove completely if added by doctor
        newArr.splice(index, 1);
      } else {
        // Toggle deleted flag for existing complaints
        newArr[index].deleted = !newArr[index].deleted;
      }
      return newArr;
    });
  }, []);

  /**
   * Adds a new complaint to the form or updates an existing one
   * If the complaint already exists (by title), it will:
   * - Undelete it if it was deleted (only applies to complaints deleted in current session)
   * - Update the startDate if it's different (marking it as edited)
   * If the complaint doesn't exist, it creates a new one
   *
   * Note: The backend never sends previously deleted complaints, so "undeleting"
   * only applies to complaints deleted during the current editing session.
   *
   * @param title Text description of the complaint
   * @param startDate When the complaint started
   * @param complaintId The complaint ID from the medical complaints list, or "new-timestamp" for custom complaints
   */
  const addNewComplaint = useCallback(
    (title: string, startDate: string, complaintId?: number | string) => {
      const validation = validations.validForAdding({ startDate });
      if (!validation.valid) {
        throw new Error(validation.error || "Invalid complaint data");
      }

      setFormComplaints((curr) => {
        // Check if complaint already exists
        const existingIndex = validations.findComplaintIndex(curr, {
          id: complaintId || 0,
          title,
        });

        let newArr = [...curr];

        if (existingIndex !== -1) {
          // Update existing complaint
          const existingComplaint = newArr[existingIndex];

          newArr[existingIndex] = {
            ...existingComplaint,
            deleted: false, // Undelete if it was deleted
            newStartDate:
              startDate !== existingComplaint.startDate ? startDate : undefined,
            duration: safelyFormattedDistanceToNow(startDate, "Unknown", {
              addSuffix: false,
            }),
            error: {},
          };

          return newArr;
        } else {
          // Create new complaint
          const newId = `new-${Date.now()}`;
          newArr.push({
            id: newId,
            complaintId,
            title,
            startDate,
            duration: safelyFormattedDistanceToNow(startDate, "Unknown", {
              addSuffix: false,
            }),
            deleted: false,
            createdAt: new Date().toISOString(),
            error: {},
          });
          return newArr;
        }
      });
    },
    [setFormComplaints]
  );

  /**
   * Determines if the form can be closed without saving
   *
   * The form can only be closed if no changes have been made
   *
   * @returns true if the form can be closed, false otherwise
   */
  const canCloseForm = () => {
    return isEqual(formComplaints, complaints);
  };

  /**
   * Resets the form to the original state
   */
  const resetForm = useCallback(() => {
    setFormComplaints([...complaints]);
  }, [complaints]);

  /**
   * Sets validation error messages on complaints
   * Updates the error property of each complaint based on validation rules
   */
  const setErrors = useCallback(() => {
    setFormComplaints((old) =>
      old.map((complaint) => ({
        ...complaint,
        error: {
          startDate: !validations.hasValidStartDate(complaint)
            ? "Valid start date is required and cannot be in the future"
            : "",
        },
      }))
    );
  }, []);

  /**
   * Validates the entire form and sets error messages if invalid
   *
   * @returns true if all complaints are valid, false otherwise
   */
  const checkValidations = () => {
    if (formComplaints.every(validations.valid)) {
      return true;
    }
    setErrors();
    return false;
  };

  return {
    formComplaints,
    updateComplaint,
    toggleDelete,
    addNewComplaint,
    checkValidations,
    canCloseForm,
    resetForm,
  };
}

/**
 * Validation rules for complaint data
 * Used to ensure data integrity before submission
 */
export const validations = {
  /**
   * Determines if a complaint was newly added by the doctor
   * (has ID containing 'new-')
   */
  isAdded(complaint: WorkingComplaint) {
    return complaint.id?.toString().includes("new-");
  },

  /**
   * Determines if a complaint has been marked as deleted
   */
  isDeleted(complaint: WorkingComplaint) {
    return complaint.deleted === true;
  },

  /**
   * Determines if a complaint is active (not deleted)
   */
  isActive(complaint: WorkingComplaint) {
    return !validations.isDeleted(complaint);
  },

  /**
   * Determines if a complaint has been edited
   */
  isEdited(complaint: WorkingComplaint) {
    return Boolean(complaint.newStartDate);
  },

  /**
   * Validates if a start date is provided
   */
  hasStartDate(startDate: string) {
    return Boolean(startDate && startDate.trim().length > 0);
  },

  /**
   * Validates if a start date is a valid date format
   */
  isValidStartDate(startDate: string) {
    return !isNaN(new Date(startDate).getTime());
  },

  /**
   * Validates if a start date is not in the future
   */
  isStartDateNotFuture(startDate: string) {
    return new Date(startDate) <= new Date();
  },

  /**
   * Validates if a complaint has a valid start date
   */
  hasValidStartDate(complaint: WorkingComplaint) {
    const startDate = complaint.newStartDate || complaint.startDate;
    if (!startDate) return false;

    return (
      validations.hasStartDate(startDate) &&
      validations.isValidStartDate(startDate) &&
      validations.isStartDateNotFuture(startDate)
    );
  },

  /**
   * Validates the entire complaint record
   * Rules:
   * 1. If not edited or added, it's automatically valid
   * 2. If edited or added, must have valid start date
   */
  valid(complaint: WorkingComplaint) {
    if (!validations.isEdited(complaint) && !validations.isAdded(complaint)) {
      return true;
    }

    return validations.hasValidStartDate(complaint);
  },

  /**
   * Validates the entire complaint record for adding
   * Rules:
   * 1. Must have a valid start date
   * 2. Start date cannot be in the future
   * 3. Start date must be a valid date format
   */
  validForAdding(complaint: { startDate: string }) {
    const { startDate } = complaint;

    if (!validations.hasStartDate(startDate)) {
      return { valid: false, error: "Start date is required" };
    }

    if (!validations.isValidStartDate(startDate)) {
      return { valid: false, error: "Invalid start date" };
    }

    if (!validations.isStartDateNotFuture(startDate)) {
      return { valid: false, error: "Start date cannot be in the future" };
    }

    return { valid: true, error: null };
  },

  /**
   * Determines if a complaint can be safely deleted
   * Custom complaints (added by doctor) can be permanently removed
   * API complaints should only be marked as deleted
   */
  canPermanentlyDelete(complaint: WorkingComplaint) {
    return validations.isAdded(complaint);
  },

  /**
   * Determines if the form has unsaved changes
   * Compares current complaints with original complaints
   */
  hasUnsavedChanges(
    currentComplaints: WorkingComplaint[],
    originalComplaints: WorkingComplaint[]
  ) {
    return !isEqual(currentComplaints, originalComplaints);
  },

  /**
   * Finds the index of a complaint in the complaints array
   * For custom complaints (with ID containing 'new'), it matches based on title
   * For API complaints, it matches based on complaintId
   */
  findComplaintIndex(
    complaints: WorkingComplaint[],
    targetComplaint: { id: number | string; title: string }
  ): number {
    if (
      typeof targetComplaint.id === "string" &&
      targetComplaint.id.includes("new")
    ) {
      return complaints.findIndex(
        (c) =>
          c.title.toLowerCase().trim() ===
          targetComplaint.title.toLowerCase().trim()
      );
    }
    // For API complaints, match by complaintId since the targetComplaint.id
    // represents the API complaint ID. Or if the complaint title matches.
    const indexById = complaints.findIndex(
      (c) => c.complaintId === targetComplaint.id
    );
    if (indexById !== -1) return indexById;
    return complaints.findIndex(
      (c) =>
        c.title.toLowerCase().trim() ===
        targetComplaint.title.toLowerCase().trim()
    );
  },

  /**
   * Validates if a complaint exists in the list
   */
  complaintExists(
    complaints: WorkingComplaint[],
    targetComplaint: { id: number | string; title: string }
  ) {
    return validations.findComplaintIndex(complaints, targetComplaint) !== -1;
  },
};
