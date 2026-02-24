/**
 * @module OnboardingStack
 * @description This module contains the onboarding stack.
 *
 * @exports OnboardingStack
 * @exports type { OnboardingNavigatorParams }
 */

import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { CustomHeader } from "shared/components";

import {
  SignIn,
  Onboarding,
  SignInOtpVerification,
  SignUpOtpVerification,
  CreateAccount,
} from "./screens";
import { AccountRegistrationProvider } from "./hooks";

import type { OnboardingStackParamList } from "./types";
import { capitalize } from "shared/helper";

export type { OnboardingNavigatorParams } from "./types";

const OnboardingStackN = createNativeStackNavigator<OnboardingStackParamList>();

export function OnboardingStack() {
  return (
    <AccountRegistrationProvider>
      <OnboardingStackN.Navigator screenOptions={{ headerShown: false }}>
        <OnboardingStackN.Screen
          name="Onboarding"
          component={Onboarding}
          options={{ gestureEnabled: true }}
          initialParams={{ index: 0 }}
        />
        {/* SignIn flow */}
        <OnboardingStackN.Group>
          <OnboardingStackN.Screen
            name="SignIn"
            component={SignIn}
            options={{
              headerShown: true,
              animation: "slide_from_bottom",
              animationTypeForReplace: "pop",
              gestureEnabled: true,
              header: () => (
                <CustomHeader heading="Sign In" subHeading="Welcome back" />
              ),
            }}
          />
          <OnboardingStackN.Screen
            name="SignInOtpVerification"
            component={SignInOtpVerification}
            options={{
              headerShown: true,
              animation: "slide_from_right",
              animationTypeForReplace: "pop",
              header: () => <CustomHeader heading="Verify OTP" noBack />,
            }}
          />
        </OnboardingStackN.Group>
        {/* SignUp flow */}
        <OnboardingStackN.Group>
          <OnboardingStackN.Screen
            name="CreateAccount"
            component={CreateAccount}
            options={{
              headerShown: true,
              gestureEnabled: true,
              header: () => (
                <CustomHeader
                  heading="Create your account"
                  subHeading="Start your journey"
                />
              ),
            }}
          />
          <OnboardingStackN.Screen
            name="OtpVerification"
            component={SignUpOtpVerification}
            options={{
              headerShown: true,
              gestureEnabled: true,
              animation: "slide_from_right",
              header: ({ route }) => (
                <CustomHeader
                  heading={`${capitalize(
                    (route.params as { type: string })?.type || "phone"
                  )} verification`}
                  noBack
                />
              ),
            }}
            initialParams={{
              type: "phone",
            }}
          />
        </OnboardingStackN.Group>
      </OnboardingStackN.Navigator>
    </AccountRegistrationProvider>
  );
}
