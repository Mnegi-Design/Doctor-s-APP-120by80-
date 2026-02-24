import { useEffect, useRef, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { View } from "react-native";

import {
  Button,
  KeyboardAnimatedView,
  KeyboardAwareScrollView,
  Toast,
} from "shared/components";
import { pageStyle } from "shared/styles";
import { spacing } from "design-constants";
import { useUnauthAuth } from "shared/hooks/useAuth";

import { OtpInput, ResendOtp, SizedLogo } from "../components";
import { contentStyles } from "./genericStyle";
import { useAccountRegistration } from "../hooks/useAccountRegistration";

import type { OnboardingStackScreenProps } from "../types";

// TODO: Error handling to be taken up
const OTP_LENGTH = 4;

export const SignInOtpVerification = ({
  route,
  navigation,
}: OnboardingStackScreenProps<"SignInOtpVerification">) => {
  const { mobile } = route.params;
  const { validateOtp, requestOtp } = useUnauthAuth();

  const submitHandler = async (otp: string) => {
    await validateOtp(mobile, otp)
      .then((userDetail) => {
        // handle navigation appropriately
        // TODO: Actually this should be determined based on the context value
        // if user's profile is completed then redirect to home, else redirect to
        // complete profile, again this should be determined by the context itself
      })
      .catch((e) => {
        console.log("Error in validating otp: ", e);
        if (e.statusCode === 422) {
          Toast.show({
            type: "error",
            text1: "Incorrect OTP",
            text2: "The OTP entered is incorrect, please try again",
          });
          return;
        }
        if (e.statusCode === 410) {
          Toast.show({
            type: "error",
            text1: "OTP Expired",
            text2:
              "The OTP entered has expired, please wait sometime before attempting again",
          });
          navigation.pop();
          return;
        }
        // TODO: Add an error here
      });
  };

  const resendHandler = () =>
    requestOtp(mobile).catch((e) => console.log("Error in resending otp: ", e));

  return (
    <OtpVerification
      {...route.params}
      submitHandler={submitHandler}
      resendHandler={resendHandler}
    />
  );
};

/**
 * The internal implementation of this component relies on the order of
 * rendering that is, it expects that phone verification is rendered first
 * and then email verification is rendered, and based on this the request
 * is sent to the API accordingly.
 */
export const SignUpOtpVerification = ({
  route,
  navigation,
}: OnboardingStackScreenProps<"OtpVerification">) => {
  const { type } = route.params;
  const { formData, setFormData, requestOtps } = useAccountRegistration();
  const { verifyDetails } = useUnauthAuth();

  const timerId = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  const submitHandler = async (otp: string) => {
    if (otp.length !== OTP_LENGTH || !/^\d{4}$/.test(otp)) {
      Toast.show({
        type: "error",
        text1: "Invalid OTP",
        text2: "Please enter a valid OTP",
      });
      return;
    }
    if (type === "phone") {
      setFormData((prev) => ({ ...prev, mobileOtp: otp }));
      // ensure there are no errors in the otp input
      navigation.setParams({ type: "email" });
    } else if (type === "email") {
      const next = formData;
      setFormData((prev) => ({ ...prev, emailOtp: otp }));

      const verificationData = {
        mobile: next.mobile,
        email: next.email,
        name: next.name,
        mobileOtp: next.mobileOtp, // From params
        emailOtp: otp, // From local state (current input)
      };

      await verifyDetails(verificationData)
        .then((d) => console.log("verify details response: ", d))
        .catch((e) => {
          if (e.statusCode === 422) {
            Toast.show({
              type: "error",
              text1: "Incorrect OTP",
              text2: "The OTP entered do not match, please try again",
              visibilityTime: 5000,
              onPress: () =>
                navigation.popTo("OtpVerification", { type: "phone" }),
            });
            timerId.current = setTimeout(
              () => navigation.popTo("OtpVerification", { type: "phone" }),
              5000
            );
          } else if (e.statusCode === 410) {
            Toast.show({
              type: "error",
              text1: "OTP expired",
              text2: "The OTP entered has expired, please regenerate new OTP",
              visibilityTime: 5000,
              onPress: () => navigation.popToTop(),
            });
            timerId.current = setTimeout(() => navigation.popToTop(), 5000);
          }
          throw e;
        });
    }
  };

  const resendHandler = async () => {
    await requestOtps()
      .then(() => {
        Toast.show({
          type: "success",
          text1: "OTPs resent",
          text2: "Please check your email and mobile for the OTPs",
          visibilityTime: 5000,
          onPress: () => {
            if (type === "email") {
              navigation.setParams({ type: "phone" });
            }
            Toast.hide();
          },
        });
        timerId.current = setTimeout(() => {
          if (type === "email") {
            navigation.setParams({ type: "phone" });
          }
        }, 5000);
      })
      .catch((e) => {
        if (e.statusCode === 429) {
          Toast.show({
            type: "error",
            text1: "Too many requests",
            text2: "Too many incorrect attempts, please try again in some time",
            visibilityTime: 5000,
          });
          navigation.popTo("CreateAccount");
        } else {
          throw e;
        }
      });
  };

  return (
    <OtpVerification
      key={type}
      {...route.params}
      submitHandler={submitHandler}
      resendHandler={resendHandler}
      error={
        type === "phone" ? formData.errors.mobileOtp : formData.errors.emailOtp
      }
    />
  );
};

type OtpVerificationProps = {
  type?: "phone" | "email";
  submitHandler: (otp: string) => Promise<void>;
  resendHandler: () => Promise<{ message: string } | void>;
  error?: string;
};

const OtpVerification = ({
  type = "phone",
  submitHandler,
  resendHandler,
  error,
}: OtpVerificationProps) => {
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  //TODO: add the validation for OTP in the OTP input component
  const canSubmit = otp.length === OTP_LENGTH;

  const onSubmit = async () => {
    setIsSubmitting(true);
    submitHandler(otp)
      .catch((e) => {
        console.log("Error in validating otp: ", e);
      })
      .finally(() => setIsSubmitting(false));
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{
        flexGrow: 1,
      }}
      bounces={false}
      keyboardShouldPersistTaps="handled"
    >
      <SafeAreaView style={pageStyle.container}>
        <View style={contentStyles.container}>
          <View style={{ gap: spacing.XLG }}>
            <SizedLogo containerStyle={{ marginTop: spacing.HG }} />
            <View>
              {/* TODO: rename handleOTP to something better */}
              <OtpInput
                onChange={(value) => setOtp(value)}
                label={`Enter OTP received on your ${
                  type === "phone" ? "mobile" : "email"
                }`}
                description={`We just sent you a verification code on your ${
                  type === "phone" ? "mobile" : "email"
                }`}
                error={error}
              />
            </View>
          </View>
          <View style={{ gap: spacing.LG }}>
            <ResendOtp resendHandler={resendHandler} />
            <Button
              onPress={onSubmit}
              disabled={!canSubmit || isSubmitting}
              variant="filled"
              size="medium"
              label="Verify OTP"
            />
            <KeyboardAnimatedView />
          </View>
        </View>
      </SafeAreaView>
    </KeyboardAwareScrollView>
  );
};
