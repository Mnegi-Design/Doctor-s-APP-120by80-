import { useEffect, useState } from "react";
import isEqual from "lodash.isequal";

export type Day = (typeof days)[number];

type Session = {
  start: string;
  end: string;
  breaks: number;
};
export type NewSession = { repeatsOn: string[] } & Session;
export type ExistingSession = { id: number } & Session;

export type WeekSchedule = Record<Day, ExistingSession[]>;

export type ChangeHandler = <K extends keyof NewSession>(
  key: K,
  value: NewSession[K]
) => void;

const sched: WeekSchedule = {
  monday: [
    { id: 1, start: "8:00", end: "10:00", breaks: 3 },
    { id: 2, start: "11:00", end: "13:00", breaks: 2 },
    { id: 3, start: "15:00", end: "17:00", breaks: 0 },
  ],
  tuesday: [{ id: 4, start: "8:00", end: "10:00", breaks: 2 }],
  wednesday: [
    { id: 5, start: "8:00", end: "10:00", breaks: 3 },
    { id: 6, start: "11:00", end: "13:00", breaks: 2 },
    { id: 7, start: "15:00", end: "17:00", breaks: 0 },
  ],
  thursday: [
    { id: 8, start: "8:00", end: "10:00", breaks: 3 },
    { id: 9, start: "11:00", end: "13:00", breaks: 2 },
    { id: 10, start: "15:00", end: "17:00", breaks: 0 },
  ],
  friday: [
    { id: 11, start: "8:00", end: "10:00", breaks: 3 },
    { id: 12, start: "11:00", end: "13:00", breaks: 2 },
  ],
  saturday: [
    { id: 13, start: "8:00", end: "10:00", breaks: 3 },
    { id: 14, start: "11:00", end: "13:00", breaks: 2 },
    { id: 15, start: "15:00", end: "17:00", breaks: 0 },
  ],
  sunday: [],
};

// TODO: add the actual implementation for fetching the schedule details
async function fetchScheduleDetails(token?: string): Promise<WeekSchedule> {
  return new Promise((res) => setTimeout(() => res(sched), 1000));
}

// TODO: add the actual implementation for saving the schedule details
function saveScheduleDetails(data: NewSession, token?: string) {
  return new Promise((res) => setTimeout(() => res(true), 750));
}

async function updateScheduleDetails(
  id: number,
  data: ExistingSession,
  token?: string
) {
  return new Promise((res) => setTimeout(() => res(true), 750));
}

async function removeSchedule(id: number, token?: string) {
  return new Promise((res) => setTimeout(() => res(true), 750));
}

type FormState<T> = {
  loading: boolean;
  isSubmitting: boolean;
  error: string | null;
  data: T;
  canSubmit: boolean;
};

// Since this is going to be dynamic in nature, ensure that changes to this
// doesn't impact any functionality
export const days = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export function useSchedule() {
  const [state, setState] = useState<FormState<WeekSchedule>>({
    loading: true,
    isSubmitting: false,
    error: null,
    data: {} as WeekSchedule,
    canSubmit: false,
  });

  const [formState, setFormState] = useState<ExistingSession | NewSession>(
    {} as ExistingSession | NewSession
  );

  useEffect(() => {
    fetchScheduleDetails()
      .then((data) => {
        setState((prev) => ({
          ...prev,
          data,
        }));
      })
      .catch((error) => {
        setState((prev) => ({
          ...prev,
          error: error.message,
        }));
      })
      .finally(() => {
        setState((prev) => ({
          ...prev,
          loading: false,
        }));
      });
  }, []);

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      canSubmit: !isEqual(prev.data, formState),
    }));
  }, [formState]);

  const submitSchedule = async () => {
    setState((prev) => ({ ...prev, isSubmitting: true }));
    saveScheduleDetails(formState as NewSession)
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

  const updateSchedule = async (id: number) => {
    setState((prev) => ({ ...prev, isSubmitting: true }));
    updateScheduleDetails(id, formState as ExistingSession)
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

  const editSchedule = (data: ExistingSession | undefined) => {
    if (!data) {
      setFormState({} as NewSession);
      return;
    }
    setFormState(data as ExistingSession);
  };

  const deleteSchedule = async (id: number) => {
    setState((prev) => ({ ...prev, isSubmitting: true }));
    removeSchedule(id)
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

  return {
    schedule: state,
    submitSchedule,
    changeHandler,
    updateSchedule,
    deleteSchedule,
    editSchedule,
  };
}
