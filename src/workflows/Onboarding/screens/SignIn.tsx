import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, KeyboardAwareScrollView, Toast } from "shared/components";
import { pageStyle } from "shared/styles";
import { colors, spacing } from "design-constants";
import { useUnauthAuth } from "shared/hooks/useAuth";

import {
  MobileInput,
  validMobileNumber,
  TextLineButton,
  SizedLogo,
} from "../components";
import { contentStyles } from "./genericStyle";

import type { OnboardingStackScreenProps } from "../types";

export const SignIn = ({
  navigation,
}: OnboardingStackScreenProps<"SignIn">) => {
  const insets = useSafeAreaInsets();
  const { requestOtp } = useUnauthAuth();
  const [mobileNumber, setMobileNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit =
    mobileNumber.length === 10 && validMobileNumber(mobileNumber) === undefined;

  const timerId = useRef<ReturnType<typeof setTimeout> | null>(null);
  const signUpRedirection = () => {
    navigation.replace("CreateAccount", {
      mobile: mobileNumber,
    });
    if (timerId.current) {
      clearTimeout(timerId.current);
    }
    // This is safe to call even if the toast is not visible
    Toast.hide();
  };

  useEffect(() => {
    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  const submitHandler = () => {
    setIsSubmitting(true);

    requestOtp(mobileNumber)
      .then((d) => {
        if (d?.message && d?.message === "user not found") {
          Toast.show({
            type: "info",
            text1: "Please sign up",
            text2:
              "It appears you do not have an account with us, Sign up instead",
            onPress: signUpRedirection,
            visibilityTime: 5000,
          });
          timerId.current = setTimeout(() => {
            signUpRedirection();
          }, 5000);
        } else {
          navigation.push("SignInOtpVerification", {
            mobile: mobileNumber,
          });
        }
      })
      .catch((e) => {
        Toast.show({
          type: "error",
          text1: "OTP request failed",
          text2: e.message ?? "Please try again",
        });
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: insets.bottom,
        backgroundColor: colors.bg.PRIMARY,
      }}
      bounces={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={pageStyle.container}>
        <View style={contentStyles.container}>
          <View style={{ gap: spacing.XLG }}>
            <SizedLogo containerStyle={{ marginTop: spacing.HG }} />
            <View>
              <MobileInput
                onChangeText={(text) => setMobileNumber(text)}
                onSubmitEditing={submitHandler}
                errorMessage={
                  mobileNumber.length === 10
                    ? validMobileNumber(mobileNumber)
                    : undefined
                }
              />
            </View>
          </View>
          <View style={{ gap: spacing.LG }}>
            <Button
              onPress={submitHandler}
              disabled={!canSubmit || isSubmitting}
              variant="filled"
              size="medium"
              label="Request OTP"
            />
            <View>
              <TextLineButton
                pressHandler={signUpRedirection}
                text="Are you a new user?"
                underlinedText="Signup Instead"
              />
            </View>
          </View>
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};
