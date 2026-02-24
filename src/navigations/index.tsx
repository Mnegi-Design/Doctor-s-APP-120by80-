import { createStackNavigator } from "@react-navigation/stack";
import { ErrorBoundary } from "react-error-boundary";
import { View } from "react-native";

// TODO: remove this once all the flows are correctly implemented
import {
  screens as setting,
  SettingsNavigatorParams,
  TempDeleteScreen,
} from "workflows/Settings";

import { Button, CustomHeader, Typography } from "shared/components";
import { SettingsStack } from "workflows/Settings";
import { OnboardingStack, ProfileCreationStack } from "workflows/Onboarding";
import { Dashboard } from "workflows/Dashboard/screens";
import { useAuth, useUnauthAuth } from "shared/hooks/useAuth";
import { VisitStack } from "workflows/Visit";

import type {
  OnboardingNavigatorParams,
  ProfileCreationNavigatorParams,
} from "workflows/Onboarding";
import type { VisitInfo } from "workflows/Visit";
import {
  NotificationProvider,
  CameraMicProvider,
  StaticDataProvider,
} from "shared/hooks";

export type RootStackParamList =
  | OnboardingNavigatorParams
  | ProfileCreationNavigatorParams
  | ApprovedUserStackParamList;

export const RootStack = () => {
  const { loginStatus, logOut } = useUnauthAuth();

  return (
    <ErrorBoundary
      resetKeys={[loginStatus]}
      fallback={
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Typography variant="H_LG">Something went wrong</Typography>
          <Button
            onPress={() => {
              logOut();
            }}
          >
            Logout
          </Button>
        </View>
      }
      onError={(error, info) => {
        console.log("Error:", error);
        console.log("Info:", info);
      }}
    >
      {loginStatus !== "loggedIn" ? (
        <OnboardingStack />
      ) : (
        <AuthenticatedStack />
      )}
    </ErrorBoundary>
  );
};

function AuthenticatedStack() {
  const { userDetail } = useAuth();
  const isApproved = userDetail?.user?.isApproved === 1;

  if (!isApproved) {
    return <ProfileCreationStack />;
  }

  return <ApprovedUserStack />;
}

export type ApprovedUserStackParamList = {
  Dashboard: undefined;

  TermAndCondition: undefined;

  // This is also being duplicated in the workflows/Visit/types.ts file and it is
  // duplicated here to avoid circular dependency errors.
  VisitFlow: VisitInfo;

  // This is only to get the app store approval
  TempDeleteScreen: undefined;

  // These are to support

  //   // Work in progress for the stacks/screens below this comment
  //   TermAndCondition: undefined;
};

const ApprovedUserStackN = createStackNavigator<ApprovedUserStackParamList>();

function ApprovedUserStack() {
  return (
    <NotificationProvider>
      <CameraMicProvider>
        <StaticDataProvider>
          <ApprovedUserStackN.Navigator screenOptions={{ headerShown: false }}>
            <ApprovedUserStackN.Screen
              name="Dashboard"
              component={Dashboard}
              options={{
                headerShown: true,
                gestureEnabled: false,
                // TODO: Appointments for today actually to be done
                header: () => <CustomHeader heading="Appointments" noBack />,
              }}
            />
            {/* Work in progress for the stacks/screens below this comment */}
            <ApprovedUserStackN.Screen
              name="VisitFlow"
              component={VisitStack}
              options={{
                headerShown: false,
              }}
            />
            <ApprovedUserStackN.Screen
              name="TempDeleteScreen"
              component={TempDeleteScreen}
              options={{
                headerShown: true,
                gestureEnabled: false,
                header: () => <CustomHeader heading="Settings" />,
              }}
            />
            <ApprovedUserStackN.Screen
              options={{
                headerShown: true,
                animation: "slide_from_bottom",
                presentation: "modal",
              }}
              name="TermAndCondition"
              component={setting.TermAndCondition}
            />
          </ApprovedUserStackN.Navigator>
        </StaticDataProvider>
      </CameraMicProvider>
    </NotificationProvider>
  );
}
