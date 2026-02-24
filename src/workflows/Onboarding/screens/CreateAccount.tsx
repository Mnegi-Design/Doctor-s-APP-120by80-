import { useState, useEffect, useRef } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { spacing } from "design-constants";
import { Button, KeyboardAwareScrollView, Toast } from "shared/components";
import { pageStyle } from "shared/styles";
import {
  NewAccountForm,
  TextLineButton,
  validMobileNumber,
  validEmail,
  SizedLogo,
} from "../components";
import { contentStyles } from "./genericStyle";
import { useAccountRegistration } from "../hooks";

import type { OnboardingStackScreenProps } from "../types";

export function CreateAccount({
  navigation,
  route,
}: OnboardingStackScreenProps<"CreateAccount">) {
  const { formData, setFormData, requestOtps, submitEditingHandler } =
    useAccountRegistration();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const timerId = useRef<ReturnType<typeof setTimeout> | null>(null);

  const submitEnabled =
    validMobileNumber(formData.mobile) === undefined &&
    validEmail(formData.email) === undefined;

  const signInRedirection = () => {
    if (timerId.current) {
      clearTimeout(timerId.current);
    }
    navigation.replace("SignIn");
    Toast.hide();
  };

  useEffect(() => {
    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  useEffect(() => {
    const { mobile } = route.params || {};
    if (mobile) {
      setFormData((prev) => ({ ...prev, mobile }));
    }
  }, [route.params, setFormData]);

  const onSubmit = () => {
    setIsSubmitting(true);
    requestOtps()
      .then(() => {
        navigation.push("OtpVerification", {
          type: "phone",
        });
      })
      .catch((e) => {
        if (e.statusCode === 409) {
          Toast.show({
            type: "error",
            text1: "User already exists",
            text2: "You already have an account with us, please login instead",
            onPress: signInRedirection,
            visibilityTime: 5000,
          });
          timerId.current = setTimeout(() => {
            signInRedirection();
          }, 5000);
          return;
        }
        if (e.statusCode === 429) {
          Toast.show({
            type: "error",
            text1: "Too many requests",
            text2:
              "Due to recent failed or incorrect attempts, please wait before retrying",
            visibilityTime: 5000,
          });
          timerId.current = setTimeout(() => {
            navigation.popToTop();
          }, 5000);
          return;
        }
        console.log("error in api submission: ", e);
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      bottomOffset={64}
      bounces={false}
      keyboardShouldPersistTaps="handled"
    >
      <SafeAreaView style={pageStyle.container}>
        <View style={contentStyles.container}>
          <View style={{ gap: spacing.XLG }}>
            <SizedLogo containerStyle={{ marginTop: spacing.HG }} />
            <NewAccountForm
              values={formData}
              changeHandler={(field, value) => {
                setFormData((prev) => ({ ...prev, [field]: value }));
              }}
              onSubmitEditing={submitEditingHandler}
              errorMessages={formData.errors}
            />
          </View>
          <View style={{ gap: spacing.LG, marginBottom: spacing.MD }}>
            <Button
              onPress={onSubmit}
              disabled={!submitEnabled || isSubmitting}
              size="medium"
              label="Create Account"
            />
            <View>
              <TextLineButton
                pressHandler={signInRedirection}
                text="Already have an account?"
                underlinedText="Login instead"
              />
            </View>
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAwareScrollView>
  );
}
