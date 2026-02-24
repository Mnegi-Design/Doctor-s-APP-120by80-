import type { ProfileCreationScreenProps } from "../types";

export type ProfileCreationStackParams = {
  PersonalDetails: undefined;
  EducationDetails: undefined;
  ProfessionalDetails: undefined;
};

export const steps = [
  {
    label: "Personal",
    navPath: "PersonalDetails",
  },
  {
    label: "Education",
    navPath: "EducationDetails",
  },
  {
    label: "Professional",
    navPath: "ProfessionalDetails",
  },
] satisfies {
  navPath: keyof ProfileCreationStackParams;
  label: string;
}[];

/**
 * Navigates to the next or previous step based on the current index
 * and the index of the step to navigate to.
 */
export function genericNavHandler({
  navigation,
  currentIndex,
  index,
}: {
  navigation: ProfileCreationScreenProps<
    "PersonalDetails" | "EducationDetails" | "ProfessionalDetails"
  >["navigation"];
  currentIndex: number;
  index: number;
}) {
  if (index > currentIndex) {
    navigation.navigate(steps[index].navPath);
  } else if (index < currentIndex) {
    navigation.popTo(steps[index].navPath);
  } else {
    return;
  }
}
