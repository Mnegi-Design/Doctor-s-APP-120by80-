import { ComponentProps } from "react";

import { InputField, KeyboardController } from "shared/components";

function onlyNumbers(input: string): string {
  return input.replaceAll(new RegExp(/[^0-9]/g), "");
}

/**
 * This function checks if the mobile number is a valid 10 digit number, and
 * returns an error message if it is not, else it returns undefined.
 */
export function validMobileNumber(mobile: string): string | undefined {
  if (typeof mobile !== "string") return "Mobile number can only be a string";
  const digits = onlyNumbers(mobile);
  return digits.length === 10 ? undefined : "Mobile number must be 10 digits";
}

export function MobileInput({
  onChange,
  ...props
}: Omit<ComponentProps<typeof InputField>, "id" | "variant">) {
  return (
    <InputField
      id="mobile"
      variant="medium"
      labelText="Mobile"
      keyboardType="phone-pad"
      placeholder="10 digit mobile"
      rightIcon="phone"
      maxLength={10}
      autoComplete="tel"
      additionalStyles={{ letterSpacing: 1.0 }}
      onChange={(e) => {
        if (e.nativeEvent.text.length === 10) {
          // TODO: trigger the keyboard to go down
          KeyboardController.dismiss();
        }
        onChange ? onChange(e) : null;
      }}
      {...props}
    />
  );
}
