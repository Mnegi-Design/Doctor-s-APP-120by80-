/**
 * @module ProfileCreationStack
 * @description This module contains the profile creation stack.
 *
 * @exports ProfileCreationStack
 * @exports type { ProfileCreationNavigatorParams }
 */

import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { CustomHeader } from "shared/components";
import { useAuth } from "shared/hooks";
import { TermAndCondition, UnderReview } from "workflows/Settings/screens";

import { PersonalDetail, EducationDetail, ProfessionalDetail } from "./screens";
import { ProfileCreationFormProvider } from "./hooks";
import { NotificationProvider } from "shared/hooks/useNotification";
import type { ProfileCreationStackParamList } from "./types";

export type { ProfileCreationNavigatorParams } from "./types";

const PCStack = createNativeStackNavigator<ProfileCreationStackParamList>();

// TODO: Add the settings screen once it is finalized

/* <restrictedStack.Screen
        options={{
          headerShown: false,
          gestureEnabled: false,
          animation: "default",
        }}
        name="SettingsFlow"
        component={SettingsStack}
      /> */

export function ProfileCreationStack() {
  const { userDetail } = useAuth();
  const isProfileSubmitted = userDetail?.user?.profileSubmitted;

  return (
    <NotificationProvider>
      <ProfileCreationFormProvider>
        <PCStack.Navigator screenOptions={{ headerShown: false }}>
          {/* only render the form if the profile hasn't been submitted, or is awaiting review */}
          {!isProfileSubmitted && (
            <PCStack.Group>
              <PCStack.Screen
                name="PersonalDetails"
                component={PersonalDetail}
                options={{
                  headerShown: true,
                  gestureEnabled: false,
                  animation: "slide_from_right",
                  header: () => (
                    <CustomHeader heading="Complete your profile" noBack />
                  ),
                }}
              />
              <PCStack.Screen
                name="EducationDetails"
                component={EducationDetail}
                options={{
                  headerShown: true,
                  animation: "slide_from_right",
                  header: () => (
                    <CustomHeader heading="Complete your profile" />
                  ),
                }}
              />
              <PCStack.Screen
                name="ProfessionalDetails"
                component={ProfessionalDetail}
                options={{
                  headerShown: true,
                  animation: "slide_from_right",
                  header: () => (
                    <CustomHeader heading="Complete your profile" />
                  ),
                }}
              />
            </PCStack.Group>
          )}

          <PCStack.Screen
            name="UnderReview"
            options={{
              headerShown: true,
              gestureEnabled: false,
              header: () => <CustomHeader heading="Under Review" noBack />,
            }}
            component={UnderReview}
          />

          <PCStack.Screen
            name="TermAndCondition"
            component={TermAndCondition}
            options={{
              headerShown: true,
              presentation: "modal",
              animation: "slide_from_bottom",
            }}
          />
        </PCStack.Navigator>
      </ProfileCreationFormProvider>
    </NotificationProvider>
  );
}
