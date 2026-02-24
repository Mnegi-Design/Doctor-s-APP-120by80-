import type { NavigatorScreenParams } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

// This is used in the onboarding.stack.tsx file to define the stack
export type OnboardingStackParamList = {
  Onboarding: { index: number };
  // sign in group
  SignIn: undefined;
  SignInOtpVerification: { mobile: string };

  // sign up group
  CreateAccount: { mobile?: string } | undefined;
  OtpVerification: { type: "email" } | { type: "phone" };
};

// This is used locally in the screens
export type OnboardingStackScreenProps<
  T extends keyof OnboardingStackParamList
> = NativeStackScreenProps<OnboardingStackParamList, T>;

// This is required for the navigation/index.tsx file, this
// will have to be exported from this workflow module
export type OnboardingNavigatorParams =
  NavigatorScreenParams<OnboardingStackParamList>;

// Profile creation stack
export type ProfileCreationStackParamList = {
  PersonalDetails: undefined;
  EducationDetails: undefined;
  ProfessionalDetails: undefined;
  UnderReview: undefined;
  // SettingsFlow: SettingsNavigatorParams;
  TermAndCondition: undefined;
};

export type ProfileCreationScreenProps<
  T extends keyof ProfileCreationStackParamList
> = NativeStackScreenProps<ProfileCreationStackParamList, T>;

export type ProfileCreationNavigatorParams =
  NavigatorScreenParams<ProfileCreationStackParamList>;
