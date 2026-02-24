import { useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { spacing } from "design-constants";
import { KeyboardAwareScrollView, Button } from "shared/components";
import { pageStyle } from "shared/styles";

import { EducationDetailForm, QuickNav, ErrorBlock } from "../components";

import { formStyles } from "./genericStyle";
import { steps, genericNavHandler } from "./quickNavHelper";
import { useProfileForm } from "../hooks/useProfileCreation";

import type { ProfileCreationScreenProps } from "../types";

export function EducationDetail({
  navigation,
}: ProfileCreationScreenProps<"EducationDetails">) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState({
    errors: [] as string[],
    isSubmitting: false,
  });
  const { formState } = useProfileForm();
  const currentIndex = 1;

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      bounces={false}
    >
      <View style={[pageStyle.container, { paddingBottom: insets.bottom }]}>
        <View style={formStyles.container}>
          {/* the zIndex here ensures that the content if appearing above
              the button is still accessible to the user */}
          <View style={{ gap: spacing.XLG, zIndex: 1 }}>
            <QuickNav
              currentIndex={currentIndex}
              data={steps.map((step, index) => ({
                label: step.label,
                navHandler: () =>
                  genericNavHandler({ navigation, currentIndex, index }),
              }))}
            />
            {state.errors.length > 0 && <ErrorBlock errors={state.errors} />}
            <EducationDetailForm />
          </View>
          <View>
            <Button
              disabled={state.isSubmitting}
              onPress={() => {
                setState((p) => ({ ...p, isSubmitting: true }));
                const errs = validateData(formState);
                if (errs.length > 0) {
                  setState((p) => ({
                    ...p,
                    errors: errs,
                    isSubmitting: false,
                  }));
                } else {
                  setState((p) => ({
                    ...p,
                    errors: errs,
                    isSubmitting: false,
                  }));
                  navigation.navigate("ProfessionalDetails");
                }
              }}
              label="Save education details"
            />
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}

function validateData(
  formState: ReturnType<typeof useProfileForm>["formState"]
): string[] {
  const errors: string[] = [];

  const {
    registrationYear,
    registrationNumber,
    registrationState,
    educationalQualifications,
    qualificationCertificates,
  } = formState;
  if (!registrationYear) {
    errors.push("Registration year is required");
  }
  if (
    registrationYear &&
    (registrationYear.length !== 4 ||
      isNaN(Number(registrationYear)) ||
      Number(registrationYear) < 1900 ||
      Number(registrationYear) > new Date().getFullYear())
  ) {
    errors.push("Registration year is invalid");
  }

  if (!registrationNumber) {
    errors.push("Registration number is required");
  }

  if (!registrationState) {
    errors.push("Registration state is required");
  }

  if (!educationalQualifications || educationalQualifications.length === 0) {
    errors.push("Educational qualifications are required");
  } else if (
    educationalQualifications &&
    !educationalQualifications.some((qual) =>
      qual.trim().toLowerCase().includes("mbbs")
    )
  ) {
    errors.push("MBBS is a mandatory education qualification");
  } else {
    educationalQualifications.forEach((qual) => {
      if (
        !qualificationCertificates[qual] ||
        qualificationCertificates[qual].length === 0
      ) {
        errors.push(`${qual} certificate is required`);
      }
    });
  }

  return errors;
}
