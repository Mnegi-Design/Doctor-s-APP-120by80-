import { ComponentProps } from "react";

import { InputField } from "shared/components";

/** This regex validates email based on the [MDN Docs](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/email#basic_validation) */
const emailRegex = new RegExp(
  "^[a-zA-Z0-9.!#$%&'*+\\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$"
);

// TODO: This regex implementation is not correct, use the ones used in the
// backend code of our API
/**
 * This function checks if the email is valid,
 * returns an error message if it is not, else it returns undefined.
 */
export function validEmail(email: string): string | undefined {
  if (typeof email !== "string") return "Email can only be a string";
  return emailRegex.test(email)
    ? undefined
    : "Please enter a valid email address";
}

export function EmailInput({
  ...props
}: Omit<ComponentProps<typeof InputField>, "id" | "variant">) {
  return (
    <InputField
      id="email"
      variant="medium"
      labelText="Email"
      keyboardType="email-address"
      placeholder="Email address"
      rightIcon="email"
      autoCapitalize="none"
      autoComplete="email"
      {...props}
    />
  );
}
