import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View } from "react-native";

import { colors, spacing } from "design-constants";
import {
  KeyboardAwareScrollView,
  KeyboardAnimatedView,
  Button,
} from "shared/components";
import { pageStyle } from "shared/styles";
import { QuickNav, ErrorBlock } from "../components";
import { PersonalDetailForm } from "../components/PersonalDetailForm";

import { formStyles } from "./genericStyle";
import { steps, genericNavHandler } from "./quickNavHelper";
import { useProfileForm } from "../hooks/useProfileCreation";
import { useAuth } from "shared/hooks";
import { subYears } from "date-fns";

import type { ProfileCreationScreenProps } from "../types";

export function PersonalDetail({
  navigation,
}: ProfileCreationScreenProps<"PersonalDetails">) {
  const insets = useSafeAreaInsets();
  const [state, setState] = useState({
    errors: [] as string[],
    isSubmitting: false,
  });
  const { formState } = useProfileForm();
  const { userDetail } = useAuth();
  const currentIndex = 0;

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: insets.bottom,
        backgroundColor: colors.bg.PRIMARY,
      }}
      keyboardShouldPersistTaps="handled"
      bottomOffset={64}
      bounces={false}
    >
      <View style={pageStyle.container}>
        <View style={formStyles.container}>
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
            <PersonalDetailForm name={userDetail.user.name} />
          </View>
          <View>
            <Button
              disabled={state.isSubmitting}
              onPress={() => {
                setState({ ...state, isSubmitting: true });
                const errs = validateData(formState);
                if (errs.length > 0) {
                  setState({ ...state, errors: errs, isSubmitting: false });
                } else {
                  setState({ ...state, errors: errs, isSubmitting: false });
                  navigation.navigate("EducationDetails");
                }
              }}
              size="medium"
              label="Save personal details"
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
  const { profileImage, dob, gender, address, pincode, panCard } = formState;
  const errors: string[] = [];

  if (!profileImage || profileImage.length === 0) {
    errors.push("Profile image is required");
  }

  if (!dob) {
    errors.push("Date of birth is required");
  } else if (new Date(dob) > subYears(new Date(), 20)) {
    // This discrepenacy is intentional presently
    errors.push("You must be at least 20 years old to create an account");
  }

  if (!gender) {
    errors.push("Gender is required");
  } else if (gender !== "male" && gender !== "female" && gender !== "other") {
    errors.push("Invalid gender");
  }

  if (!address) {
    errors.push("Address is required");
  } else if (address.length < 10) {
    errors.push("Please provide complete address to be shown on your profile");
  }

  if (!pincode) {
    errors.push("Pincode is required");
  } else if (pincode.length !== 6 || isNaN(Number(pincode))) {
    errors.push("Pincode must be 6 digits long");
  }

  if (!panCard || panCard.length === 0) {
    errors.push("PAN Card is required");
  }

  return errors;
}
