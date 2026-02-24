import { useState, useEffect } from "react";
import isEqual from "lodash.isequal";

export type FeeDetail = {
  consultFee: string;
  feeValidity: string;
  isPolicyReviewed: boolean;
  // TODO: review policy version as well
};

export type ChangeHandler = <K extends keyof FeeDetail>(
  key: K,
  value: FeeDetail[K]
) => void;

// TODO: add the actual implementation for fetching the fee details
async function fetchFeeDetails(token?: string): Promise<FeeDetail> {
  return new Promise((res) =>
    setTimeout(
      () =>
        res({
          consultFee: "",
          feeValidity: "7",
          isPolicyReviewed: false,
        }),
      1000
    )
  );
}

// TODO: add the actual implementation for saving the fee details
function saveFeeDetails(data: FeeDetail, token?: string) {
  return new Promise((res) => setTimeout(() => res(true), 750));
}

type FormState<T> = {
  loading: boolean;
  isSubmitting: boolean;
  error: string | null;
  data: T;
  canSubmit: boolean;
};

export function useFeeDetailsForm() {
  const [state, setState] = useState<FormState<FeeDetail>>({
    loading: true,
    isSubmitting: false,
    error: null,
    data: {} as FeeDetail,
    canSubmit: false,
  });

  const [formState, setFormState] = useState<FeeDetail>({} as FeeDetail);

  useEffect(() => {
    // Load the user preferences at initialization
    fetchFeeDetails()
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

  const submitFeeDetails = async () => {
    setState((prev) => ({ ...prev, isSubmitting: true }));
    console.log("formState being submitted: ", formState);
    saveFeeDetails(formState)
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

  return { feeDetails: state, submitFeeDetails, changeHandler };
}
