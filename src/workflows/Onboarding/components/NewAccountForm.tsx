import { StyleSheet, View } from "react-native";

import { InputField } from "shared/components";
import { spacing } from "design-constants";

import { MobileInput } from "./MobileInput";
import { EmailInput } from "./EmailInput";

type AccountFormFields = "name" | "mobile" | "email";

type AccountFormProps = {
  changeHandler: (field: AccountFormFields, value: string) => void;
  errorMessages: Record<AccountFormFields, string | undefined>;
  onSubmitEditing: (field: AccountFormFields) => void;
  values?: Record<AccountFormFields, string>;
};

export function NewAccountForm({
  changeHandler,
  errorMessages,
  onSubmitEditing,
  values,
}: AccountFormProps) {
  return (
    <View style={styles.formFields}>
      <InputField
        id="name"
        labelText="Name"
        onChangeText={(text) => changeHandler("name", text)}
        value={values?.name}
        placeholder="Full name"
        variant="medium"
        rightIcon="account-circle"
        autoCapitalize="words"
        autoComplete="name"
        autoCorrect={false}
        onSubmitEditing={() => onSubmitEditing("name")}
        errorMessage={errorMessages.name}
      />
      <MobileInput
        onChangeText={(text) => changeHandler("mobile", text)}
        value={values?.mobile}
        onSubmitEditing={() => onSubmitEditing("mobile")}
        errorMessage={errorMessages.mobile}
      />
      <EmailInput
        onChangeText={(text) => changeHandler("email", text)}
        value={values?.email}
        onSubmitEditing={() => onSubmitEditing("email")}
        errorMessage={errorMessages.email}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  formFields: {
    alignItems: "flex-start",
    gap: spacing.XSM,
    alignSelf: "stretch",
  },
});
