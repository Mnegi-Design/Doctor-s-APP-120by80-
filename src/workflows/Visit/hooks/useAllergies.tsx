import cloneDeep from "lodash.clonedeep";
import { useCallback, useState } from "react";
import { useVisit } from "./VisitProvider";
import isEqual from "lodash.isequal";

import type { VisitResponse } from "data/api";

/**
 * Represents the possible states of a patient allergy
 * - confirmed: Doctor has verified this allergy is present
 * - suspected: Allergy is recorded but not yet confirmed
 * - rejected: Doctor has determined this is not an actual allergy
 * or is irrelevant
 */
export type AllergyStatus = NonNullable<
  VisitResponse["visit"]["allergies"][number]["currentStatus"]
>;

export const allergyStatuses: AllergyStatus[] = [
  "Suspected",
  "Known",
  "Confirmed",
  "Not Allergic",
  "Irrelevant",
] as const;

/**
 * Represents allergy data as received from the backend or initial state
 */
type AllergyData = VisitResponse["visit"]["allergies"][number];

/**
 * Extended version of AllergyData used during the editing process
 * Tracks both original and new values to detect changes
 */
export type WorkingAllergy = Omit<
  AllergyData,
  "id" | "status" | "createdAt" | "updatedAt"
> & {
  id: string | number;
  status?: number;
  newStatus: AllergyStatus; // Current draft status (may differ from original)
  newDoctorNote: string; // Current draft note (may differ from original)
  createdAt?: string;
  updatedAt?: string;
  error: Record<string, string>;
};

/**
 * Validation rules for allergy data
 * Used to ensure data integrity before submission
 */
export const validations = {
  /**
   * Determines if an allergy was newly added by the user
   * (has no medical code assigned yet)
   */
  isAdded(allergy: WorkingAllergy) {
    return allergy.id === undefined || allergy.id.toString().startsWith("new-");
  },

  /**
   * Determines if an allergy's status has been changed
   */
  isEdited(allergy: WorkingAllergy) {
    return allergy.newStatus !== allergy.currentStatus;
  },

  /**
   * Checks if the doctor note meets minimum requirements
   * (must be at least 6 characters)
   */
  isValidDoctorNote(allergy: WorkingAllergy) {
    return (
      allergy.newDoctorNote !== undefined &&
      allergy.newDoctorNote.trim().length > 5
    );
  },

  /**
   * Validates the entire allergy record
   * Rules:
   * 1. If not edited or added, it's automatically valid
   * 2. If confirmed/rejected status, requires valid doctor note
   * 3. If suspected status, doctor note is optional
   */
  valid(allergy: WorkingAllergy) {
    if (!validations.isEdited(allergy) && !validations.isAdded(allergy))
      return true;

    if (validations.noteRequired(allergy)) {
      return validations.isValidDoctorNote(allergy);
    }
    // the default case is suspected and doctor need not write note
    return true;
  },

  /**
   * Determines if a doctor note is required for this allergy
   * Notes are required when:
   * - Status has changed AND
   * - New status is NOT "suspected"
   */
  noteRequired(allergy: WorkingAllergy) {
    return validations.isEdited(allergy) && allergy.newStatus !== "Suspected";
  },
};

/**
 * Converts backend allergies data to the working format used in forms
 * Initializes the new status/note fields with current values
 */
export function allergyExtractor(
  allergies: readonly AllergyData[]
): WorkingAllergy[] {
  return allergies.map((allergy) => ({
    ...cloneDeep(allergy),
    newStatus: allergy.currentStatus || "Suspected",
    newDoctorNote: allergy.remark || "",
    error: {},
  }));
}

/**
 * Main hook for allergies management
 *
 * This is the top-level hook that:
 * 1. Maintains the primary state of allergies
 * 2. Provides methods to update that state
 *
 * Typical usage:
 * ```
 * const { allergies, formSubmitHandler } = useAllergies();
 * ```
 *
 */
export function useAllergies() {
  const { updateSubmissionData } = useVisit();
  /**
   * Handler for when form changes are submitted
   * Updates the main allergies state with edited values
   */
  const formSubmitHandler = useCallback(
    (allergies: WorkingAllergy[]) => {
      updateSubmissionData("workingAllergies", allergies);
    },
    [updateSubmissionData]
  );

  return {
    formSubmitHandler,
  };
}

/**
 * Hook for managing the allergies form state
 *
 * This hook:
 * 1. Creates a working copy of allergies for editing
 * 2. Manages form validation and error states
 * 3. Provides methods for modifying allergies
 *
 * It works together with useAllergies, but focuses on the editing experience.
 *
 * Typical usage:
 * ```
 * const { formAllergies, updateAllergy, checkValidations } = useAllergiesForm();
 * ```
 *
 */
export function useAllergiesForm() {
  const { submissionData } = useVisit();
  const allergies = submissionData.current.workingAllergies;
  const [formAllergies, setFormAllergies] = useState(allergies);

  /**
   * Updates a specific field of an allergy at the given index
   *
   * This function is typically returned from another function that
   * captures the specific index, like:
   * ```
   * const handleStatusChange = (index) => (newStatus) =>
   *   updateAllergy(index, "newStatus", newStatus);
   * ```
   *
   * Special behavior:
   * - When setting status to "suspected", automatically clears doctor note
   *
   * @param index Array index of the allergy to update
   * @param key Field to update (status or note)
   * @param val New value
   */
  const updateAllergy = useCallback(
    (
      index: number,
      key: "newStatus" | "newDoctorNote",
      val: WorkingAllergy["newStatus" | "newDoctorNote"]
    ) => {
      // This is being done to prevent and catch the case of invalid selection
      // from components earlier
      if (
        key === "newStatus" &&
        !allergyStatuses.includes(val as AllergyStatus)
      ) {
        throw new Error("This option isn't permitted");
      }
      setFormAllergies((old) => {
        const newArr = [...old];
        newArr[index] = {
          ...old[index],
          [key]: val,
          // for the suspected case the doctor note should be erased
          ...(key === "newStatus" && val === "Suspected"
            ? { newDoctorNote: "" }
            : {}),
        };
        return newArr;
      });
    },
    []
  );

  /**
   * Removes an allergy from the form, only removes if the
   * allergy was added by the user
   * @param index Array index of the allergy to remove
   */
  const removeAllergy = useCallback((index: number) => {
    setFormAllergies((old) => {
      const newArr = [...old];
      if (newArr[index].id.toString().startsWith("new-")) {
        newArr.splice(index, 1);
        return newArr;
      }
      return newArr;
    });
  }, []);

  /**
   * Adds a new allergy to the form
   * New allergies are always added with "suspected" status
   *
   * TODO: Once the form is updated, this will have to be modified
   * to handle a potential id and not just observation text as is
   * presently being done
   *
   * @param label Text description of the allergy
   */
  const addNewAllergy = useCallback((label: string) => {
    setFormAllergies((curr) => [
      ...curr,
      {
        id: `new-${Date.now()}`,
        observation: label,
        currentStatus: "Suspected",
        newStatus: "Suspected",
        newDoctorNote: "",
        error: {},
      },
    ]);
  }, []);

  /**
   * Determines if the form can be closed without saving
   *
   * The form can only be closed if:
   * - No allergies have been modified
   * - No allergies have been added
   *
   * @returns true if the form can be closed, false otherwise
   */
  const canCloseForm = () => {
    if (isEqual(formAllergies, allergies)) {
      return true;
    }
    if (
      formAllergies.filter(validations.isEdited).length > 0 ||
      formAllergies.some(validations.isAdded)
    ) {
      return false;
    }
    return true;
  };

  /**
   * Sets validation error messages on allergies
   * Updates the error property of each allergy based on validation rules
   */
  const setErrors = useCallback(() => {
    setFormAllergies((old) =>
      old.map((allergy) => ({
        ...allergy,
        error: {
          doctorNote:
            validations.noteRequired(allergy) &&
            !validations.isValidDoctorNote(allergy)
              ? "Doctor note is required for status to be confirmed or rejected"
              : "",
        },
      }))
    );
  }, []);

  /**
   * Validates the entire form and sets error messages if invalid
   *
   * @returns true if all allergies are valid, false otherwise
   */
  const checkValidations = () => {
    if (formAllergies.every(validations.valid)) {
      return true;
    }
    setErrors();
    return false;
  };

  // TODO: create a reset function to reset the form to the original state

  return {
    formAllergies,
    updateAllergy,
    removeAllergy,
    addNewAllergy,
    checkValidations,
    canCloseForm,
  };
}
