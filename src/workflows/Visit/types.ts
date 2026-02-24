import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from "@react-navigation/native";

// This is the stack navigator paths which are available
// for the patient review flow.
export type VisitStackParamList = {
  ConsultationOverview: NavigatorScreenParams<ConsultationTabsParamList>;
  PrescriptionReview: undefined;
  // The following screens are defined outside the consultation stack
  // to achieve the desired result of not having the bottom tab bar
  // when navigating to these screens from the tab navigator.
  PatientReview: undefined;
  DoctorNotes: undefined;
  Complaints: undefined;
  Documents: undefined;
  Vital: undefined;
};

// This is used when defining the consultation tabs navigator
export type ConsultationTabsParamList = {
  Details: undefined;
  Diagnosis: undefined;
  Medicine: undefined;
  Note: undefined;
  Tests: undefined;
};

// This is exported from this module as this is the type of the
// params required by the stack navigator itself.
export type VisitInfo = {
  visitId: number;
  patientId: number;
  patientName: string;
  currentStatus: string;
};

export type ConsultationTabsScreenProps<
  T extends keyof ConsultationTabsParamList
> = CompositeScreenProps<
  BottomTabScreenProps<ConsultationTabsParamList, T>,
  NativeStackScreenProps<VisitStackParamList>
>;

type ParentStackParamList = {
  Dashboard: undefined;
  VisitFlow: VisitInfo;
};

export type VisitStackScreenProps<T extends keyof VisitStackParamList> =
  CompositeScreenProps<
    NativeStackScreenProps<VisitStackParamList, T>,
    NativeStackScreenProps<ParentStackParamList>
  >;

// // This is also being used in the navigation/index.tsx file and it is
// // duplicated here to avoid circular dependency errors.
export type ApprovedUserStackParamList<T extends keyof ParentStackParamList> =
  NativeStackScreenProps<ParentStackParamList, T>;
