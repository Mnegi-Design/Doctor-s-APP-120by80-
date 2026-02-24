import { useState, useEffect } from "react";
import isEqual from "lodash.isequal";

export type UserPreference = {
  sharePatientNotes: boolean;
  requireVitals: boolean;
  reviewPatientFeedback: boolean;
  breakDuration: string;
  scheduleReminder: string;
};

export type ChangeHandler = <K extends keyof UserPreference>(
  key: K,
  value: UserPreference[K]
) => void;

// TODO: Implement the API call to fetch the user preferences
async function fetchUserPreferences(token?: string): Promise<UserPreference> {
  return new Promise((res) =>
    setTimeout(
      () =>
        res({
          sharePatientNotes: false,
          requireVitals: false,
          reviewPatientFeedback: true,
          breakDuration: "10",
          scheduleReminder: "10",
        }),
      1000
    )
  );
}

// TODO: Implement the API call to save the user preferences
function saveUserPreferences(data: UserPreference, token?: string) {
  // process the data, convert it to the correct format and save it
  // remember there are boolean values in the data
  // fetch(req);
  return new Promise((res) => setTimeout(() => res(true), 750));
}

type FormState<T> = {
  loading: boolean;
  isSubmitting: boolean;
  error: string | null;
  data: T;
  canSubmit: boolean;
};

export function usePreferencesForm() {
  const [state, setState] = useState<FormState<UserPreference>>({
    loading: true,
    isSubmitting: false,
    error: null,
    data: {} as UserPreference,
    canSubmit: false,
  });

  const [formState, setFormState] = useState<UserPreference>(
    {} as UserPreference
  );

  useEffect(() => {
    // Load the user preferences at initialization
    fetchUserPreferences()
      .then((res) => {
        setState((prev) => ({ ...prev, error: null, data: res }));
        // set the form state to the loaded data as initial state
        setFormState(res);
      })
      .catch((err) => {
        setState((prev) => ({ ...prev, error: err.message }));
      })
      .finally(() => {
        setState((prev) => ({ ...prev, loading: false }));
      });
  }, []);

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      canSubmit: !isEqual(prev.data, formState),
    }));
  }, [formState]);

  const submitPreferences = async () => {
    setState((prev) => ({ ...prev, isSubmitting: true }));
    saveUserPreferences(formState)
      .then(() => {
        setState((prev) => ({ ...prev, canSubmit: false }));
      })
      .catch((err) => {
        setState((prev) => ({ ...prev, error: err.message }));
      })
      .finally(() => {
        setState((prev) => ({ ...prev, isSubmitting: false }));
      });
  };

  const changeHandler: ChangeHandler = (key, value) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  return { preferenceDetails: state, submitPreferences, changeHandler };
}
