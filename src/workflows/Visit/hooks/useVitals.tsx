import { useCallback, useState } from "react";
import cloneDeep from "lodash.clonedeep";

import type { VisitResponse } from "data/api";
import { useVisit } from "./VisitProvider";

/**
 * Instead of directly importing Vital from the api/types a local
 * type is being defined here to guarantee consistency with api response
 * rather than with an arbitrary type. Since the hook is expected to
 * receive this specific response at the time of invocation.
 */
export type Vital = NonNullable<VisitResponse["visit"]["vital"]>;

/**
 * A working vital is the entity which is being worked upon by the
 * doctor and it additionally contains the rejected and reason fields
 * which the doctor can populate.
 */
export type WorkingVital = {
  [key in keyof Vital]: {
    value: Vital[key];
    rejected: boolean;
    reason: string;
  };
};

/**
 * This function creates a working vital from the vital. The idea is to
 * create a clone of the vital and then use that clone as the state which
 * the user works on and updates. Then at the time of submission a diff with
 * the original is done to get the changes.
 */
export function vitalExtractor(data: Vital): WorkingVital {
  const entries = (Object.keys(data) as Array<keyof Vital>).map((key) => {
    const val = cloneDeep(data[key]);
    return [key, { value: val, rejected: false, reason: "" }];
  });

  return Object.fromEntries(entries) satisfies WorkingVital;
}

/**
 * This hook provides vital data as a modifiable state and handles
 * the form submission handler.
 *
 * This component should be rendered in the parent component which provides the
 * reset and submit handlers to the Vitals Form.
 */
export function useVitals() {
  const { submissionData, updateSubmissionData } = useVisit();
  // A second layer is being kept here to avoid re-rendering of the entire
  // provider and all it's children until the form is submitted.
  // This vital data is the one which will be rendered in the UI whenever the
  // form is open as well as in all other components. Syncing this state
  // with the submissionData (parent provider state) is being done through the
  // resetHandler and submitHandler functions.
  const [vitals, setVitals] = useState(submissionData.current.workingVitals);

  // Note this is not being reset to original to allow for incremental updates as
  // well.
  const resetVitals = useCallback(() => {
    setVitals(submissionData.current.workingVitals);
  }, []);

  const formSubmitHandler = useCallback(
    (vitals: WorkingVital) => {
      updateSubmissionData("workingVitals", vitals);
    },
    [updateSubmissionData]
  );

  return {
    vitals,
    setVitals,
    formSubmitHandler,
    resetVitals,
  };
}

/**
 * The form states here are initialized based on the current state and not
 * the original state. This is logical at present as the
 * user can continue modifying the vitals again after submission until
 * the prescription is finally submitted.
 */
export function useVitalsForm() {
  const { vitals, setVitals } = useVitals();

  if (!vitals) {
    throw new Error("Vitals data is not available");
  }

  const toggleDelete = (key: keyof WorkingVital) => {
    setVitals((prev) => {
      if (!prev) return prev;

      const newVitals = { ...prev };
      if (newVitals[key]) {
        newVitals[key].rejected = !newVitals[key].rejected;
      } else {
        // should not have happened actually
        // TODO: Raise an error and report to error reporting service
        throw new Error(`Invoked toggleDelete on a non-existent key: ${key}`);
      }
      return newVitals;
    });
  };

  const addReason = (key: keyof WorkingVital, reason: string) => {
    setVitals((prev) => {
      if (!prev) return prev;

      const newVitals = { ...prev };
      if (newVitals[key] && newVitals[key].rejected) {
        newVitals[key].reason = reason;
        return newVitals;
      } else {
        // should not have happened actually
        // TODO: Raise an error and report to error reporting service
        throw new Error(`Invoked addReason on a non-rejected key: ${key}`);
      }
    });
  };

  const canCloseForm = () => {
    if (!vitals) return true;

    const rejectedKeys = Object.keys(vitals).filter(
      (key) => vitals[key as keyof WorkingVital]?.rejected
    );
    const missingReason = rejectedKeys.filter(
      (key) => !vitals[key as keyof WorkingVital]?.reason
    );
    return missingReason.length === 0;
  };

  return {
    vitals,
    toggleDelete,
    addReason,
    canCloseForm,
  };
}
