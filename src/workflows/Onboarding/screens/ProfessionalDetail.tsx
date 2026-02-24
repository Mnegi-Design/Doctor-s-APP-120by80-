import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, spacing } from "design-constants";
import {
  KeyboardAwareScrollView,
  KeyboardAnimatedView,
  Button,
} from "shared/components";
import { pageStyle } from "shared/styles";
import {
  ProfessionalDetailForm,
  QuickNav,
  ErrorBlock,
  TextLineButton,
} from "../components";

import { formStyles } from "./genericStyle";
import { steps, genericNavHandler } from "./quickNavHelper";
import { useProfileForm } from "../hooks";
import { useAuth } from "shared/hooks";

import type { ProfileCreationScreenProps } from "../types";

/**
 * This component relies on the useProfileForm hook, so ensure this is rendered
 * within the ProfileCreationFormProvider.
 */
export function ProfessionalDetail({
  navigation,
}: ProfileCreationScreenProps<"ProfessionalDetails">) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState({
    errors: [] as string[],
    isSubmitting: false,
  });
  const { submitHandler, formState } = useProfileForm();
  const { profileSubmitted } = useAuth();
  // TODO: create a handler for submit
  const currentIndex = 2;

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: insets.bottom,
        backgroundColor: colors.bg.PRIMARY,
      }}
      keyboardShouldPersistTaps="handled"
      bounces={false}
    >
      <View style={pageStyle.container}>
        <View style={formStyles.container}>
          <View style={{ gap: spacing.XLG }}>
            <QuickNav
              currentIndex={currentIndex}
              data={steps.map((step, index) => ({
                label: step.label,
                navHandler: () =>
                  genericNavHandler({ navigation, currentIndex, index }),
              }))}
            />
            {state.errors.length > 0 && <ErrorBlock errors={state.errors} />}
            <ProfessionalDetailForm />
          </View>
          <View
            style={{
              gap: spacing.XLG,
              alignSelf: "stretch",
            }}
          >
            <TextLineButton
              text="By proceeding, you agree to the"
              underlinedText="Terms and Conditions"
              pressHandler={() => {
                navigation.navigate("TermAndCondition");
              }}
            />
            <Button
              disabled={state.isSubmitting}
              onPress={async () => {
                setState((prev) => ({ ...prev, isSubmitting: true }));
                const errs = validateData(formState);
                if (errs.length > 0) {
                  setState((prev) => ({
                    ...prev,
                    errors: errs,
                    isSubmitting: false,
                  }));
                } else {
                  submitHandler()
                    .then(() => {
                      setState((prev) => ({
                        ...prev,
                        errors: [],
                        isSubmitting: false,
                      }));
                      // TODO: Remove this once refresh token is implemented
                      // and directly invoke that in the submittedHandler of the hook
                      profileSubmitted();
                    })
                    .catch((err) => {
                      if (err.statusCode === 422) {
                        if (err.errors && Object.keys(err.errors).length > 0) {
                          setState((prev) => ({
                            ...prev,
                            errors: Object.values(
                              err.errors
                            ).flat() as string[],
                            isSubmitting: false,
                          }));
                        } else {
                          // unknown error state, can't be handled presently
                          setState((prev) => ({
                            ...prev,
                            errors: [err.message],
                            isSubmitting: false,
                          }));
                        }
                      }
                      setState((prev) => ({
                        ...prev,
                        errors: [err.message],
                        isSubmitting: false,
                      }));
                    });
                }
              }}
              label="Save professional details"
            />
            <KeyboardAnimatedView />
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}

function validateData(
  formState: ReturnType<typeof useProfileForm>["formState"]
): string[] {
  const { specialization, experienceYears, consultationLanguages } = formState;
  const errors: string[] = [];

  if (!specialization) {
    errors.push("Specialization is required");
  } else if (specialization.length < 3) {
    errors.push("Specialization is invalid");
  }

  if (!experienceYears) {
    errors.push("Experience years is required");
  } else if (
    isNaN(parseInt(experienceYears)) ||
    parseInt(experienceYears) < 0
  ) {
    errors.push("Experience years is invalid");
  }

  if (!consultationLanguages) {
    errors.push("Consultation languages are required");
  } else if (
    consultationLanguages.length < 1 ||
    !consultationLanguages.some((lang) =>
      lang.toLocaleLowerCase().includes("english")
    )
  ) {
    errors.push("English language is presently a mandatory required language");
  }

  return errors;
}
