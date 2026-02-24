import isEqual from "lodash.isequal";
import { useState, useEffect } from "react";

type FormState<T> = {
  loading: boolean;
  isSubmitting: boolean;
  error: string | null;
  data: T;
  canSubmit: boolean;
};

export type BankDetail = {
  accountNumber: string;
  accountHolderName: string;
  ifscCode: string;
  policyReviewed?: boolean;
  // TODO: Review and create a separate type for the form data and the actual data
  // policyVersion?: string;
  // bankName: string;
  // accountType: string
};

export type BankDetailChangeHandler = ChangeHandler<BankDetail>;

type ChangeHandler<T extends Record<string, unknown>> = <K extends keyof T>(
  key: K,
  value: T[K]
) => void;

async function fetchBankDetails(token?: string): Promise<BankDetail> {
  return new Promise((res) =>
    setTimeout(
      () =>
        res({
          accountNumber: "1234567890",
          accountHolderName: "John Doe",
          ifscCode: "ABCD1234567",
        }),
      1000
    )
  );
}

async function saveBankDetails(data: BankDetail, token?: string) {
  return new Promise((res) => setTimeout(() => res(true), 750));
}

async function updateBank(data: BankDetail, token?: string) {
  return new Promise((res) => setTimeout(() => res(true), 750));
}

export function useBankDetails() {
  const [state, setState] = useState<FormState<BankDetail>>({
    loading: true,
    isSubmitting: false,
    error: null,
    data: {} as BankDetail,
    canSubmit: false,
  });
  const [formState, setFormState] = useState({} as BankDetail);

  useEffect(() => {
    fetchBankDetails()
      .then((data) => {
        setState((prev) => ({ ...prev, data }));
        setFormState(data);
      })
      .catch((e) => {
        setState((prev) => ({
          ...prev,
          error: e.message,
        }));
      })
      .finally(() => {
        setState((prev) => ({
          ...prev,
          loading: false,
          canSubmit: false,
        }));
      });
    // TODO: add the token here
  }, []);

  const submitBankDetails = async () => {
    setState((prev) => ({ ...prev, isSubmitting: true }));
    saveBankDetails(formState)
      .then(() => {
        setState((prev) => ({
          ...prev,
          canSubmit: false,
        }));
        // clear form state
        setFormState({} as BankDetail);
      })
      .catch((e) => {
        setState((prev) => ({ ...prev, error: e.message }));
      })
      .finally(() => {
        setState((prev) => ({ ...prev, isSubmitting: false }));
      });
  };

  const updateBankDetails = async () => {
    setState((prev) => ({ ...prev, isSubmitting: true }));
    updateBank(formState)
      .then(() => {
        setState((prev) => ({
          ...prev,
          canSubmit: false,
        }));
        // clear form state
        setFormState({} as BankDetail);
      })
      .catch((e) => {
        setState((prev) => ({ ...prev, error: e.message }));
      })
      .finally(() => {
        setState((prev) => ({ ...prev, isSubmitting: false }));
      });
  };

  const changeHandler: BankDetailChangeHandler = (key, value) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
  };

  // TODO: this form actually requires the ability to know if any of the relevant
  // fields have been modified or not.

  return {
    bankDetails: state,
    submitBankDetails,
    updateBankDetails,
    changeHandler,
  };
}
