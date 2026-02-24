import { createContext, useContext, useRef, useState } from "react";
import { validMobileNumber, validEmail } from "../components";
import { useUnauthAuth } from "shared/hooks/useAuth";

const AccountRegistrationContext = createContext<ReturnType<
  typeof useAcctRegistration
> | null>(null);

type InputError = string | undefined;

function useAcctRegistration() {
  const { createAccount } = useUnauthAuth();
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    mobileOtp: "",
    emailOtp: "",
    errors: {
      name: undefined as InputError,
      mobile: undefined as InputError,
      email: undefined as InputError,
      mobileOtp: undefined as InputError,
      emailOtp: undefined as InputError,
    },
  });

  const isRequesting = useRef(false);

  // this function updates the nested error state
  const updateError = (field: keyof typeof formData, value: InputError) => {
    setFormData({
      ...formData,
      errors: { ...formData.errors, [field]: value },
    });
  };

  const inputsOkay = () => {
    return (
      ["name", "mobile", "email"] as (keyof (typeof formData)["errors"])[]
    ).every((field) => {
      return formData.errors[field] === undefined;
    });
  };

  const requestOtps = async () => {
    if (isRequesting.current || !inputsOkay()) return;
    try {
      isRequesting.current = true;
      await createAccount(formData.name, formData.mobile, formData.email);
    } catch (e) {
      console.log("error in api submission: ", e);
      throw e;
    } finally {
      isRequesting.current = false;
    }
  };

  // this is a very custom implementation being done to gauge if this is
  // something that helps the UX.
  // This function is used to update the error state when the each individual
  // field is submitted
  // TODO: Review the UX feedback for this by 10-May-2025
  const submitEditingHandler = (field: keyof typeof formData) => {
    if (field === "name" && validName(formData.name) !== undefined) {
      updateError("name", validName(formData.name));
    } else if (
      field === "mobile" &&
      validMobileNumber(formData.mobile) !== undefined
    ) {
      updateError("mobile", validMobileNumber(formData.mobile));
    } else if (field === "email" && validEmail(formData.email) !== undefined) {
      updateError("email", validEmail(formData.email));
    } else if (field === "mobileOtp" && formData.mobileOtp.length !== 4) {
      updateError("mobileOtp", "Invalid mobile OTP");
    } else if (field === "emailOtp" && formData.emailOtp.length !== 4) {
      updateError("emailOtp", "Invalid email OTP");
    }
  };

  return {
    formData,
    setFormData,
    requestOtps,
    submitEditingHandler,
  };
}

export function AccountRegistrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const accountRegistration = useAcctRegistration();
  return (
    <AccountRegistrationContext.Provider value={accountRegistration}>
      {children}
    </AccountRegistrationContext.Provider>
  );
}

export function useAccountRegistration() {
  const context = useContext(AccountRegistrationContext);
  if (!context || !context.requestOtps) {
    /// TODO: this should be raised to error logging service
    throw new Error(
      "useAccountRegistrationContext must be used within an AccountRegistrationProvider"
    );
  }
  return context;
}

function validName(name: string): string | undefined {
  if (typeof name !== "string") return "Name must be a string";
  if (name.trim().length <= 2) return "Please enter complete name";
  return undefined;
}
