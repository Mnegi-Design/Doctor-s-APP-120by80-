import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import {
  CompositeScreenProps,
  NavigatorScreenParams,
} from "@react-navigation/native";
import * as Linking from "expo-linking";

import { Button, CustomHeader, Typography } from "shared/components";

import {
  UnderReview,
  AddReviewDetail,
  PreferenceDetail,
  FeeDetail,
  ScheduleDetail,
  BankDetail,
} from "./screens";
import { ScrollView, View } from "react-native";
import { modalStyles, pageStyle } from "shared/styles";
import { colors, spacing } from "design-constants";
import { useAuth } from "shared/hooks";
import { _ConfirmationModal } from "shared/hooks/ConfirmationModal";
import { useState } from "react";
import { gbgText } from "./gbg_text";
export * as screens from "./screens";

// import type { RestrictedStackParamList } from "navigations";

/**
 * This is being imported for use in the screens which are leveraging this
 * for redirection to screens within this stack.
 */
export type SettingsStackParamList = {
  UnderReview: undefined;
  AddDetails: undefined;
  Preferences: undefined;
  FeeDetails: undefined;
  ScheduleDetails: undefined;
  BankDetails: undefined;
};

/**
 * This is the type to be used in the root navigator to ensure that
 * navigation to screens of this stack is type safe and accounts for
 * params that are expected to be passed to the screens in this stack.
 */
export type SettingsNavigatorParams =
  NavigatorScreenParams<SettingsStackParamList>;

/**
 * This is the type to be used in the screens of this stack to ensure that
 * the navigation object is type safe and accounts for params that are expected
 * to be passed to the screens in this stack.
 *
 * @example
 * import type { SettingsStackScreenProps } from "workflows/Settings";
 *
 * const MyScreen = ({ navigation, route }: SettingsStackScreenProps<"UnderReview">) => {
 *  // screen implementation
 * }
 */
// export type SettingsScreenProps<T extends keyof SettingsStackParamList> =
//   CompositeScreenProps<
//     NativeStackScreenProps<SettingsStackParamList, T>,
// NativeStackScreenProps<RestrictedStackParamList>
//   >;
export type SettingsScreenProps<T extends keyof SettingsStackParamList> =
  NativeStackScreenProps<SettingsStackParamList, T>;

const SStack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsStack() {
  // TODO: based on the context, header values should be updated as well,
  // i.e. add should get updated to edit if changes are saved
  return (
    <SStack.Navigator>
      <SStack.Screen
        name="UnderReview"
        options={{
          headerShown: true,
          gestureEnabled: false,
          header: () => <CustomHeader heading="Under Review" />,
        }}
        component={UnderReview}
      />
      {/* <SStack.Screen
        name="AddDetails"
        component={AddReviewDetail}
        options={{
          headerShown: true,
          gestureEnabled: false,
          header: () => <CustomHeader heading="Under review" />,
        }}
      />
      <SStack.Screen
        name="Preferences"
        component={PreferenceDetail}
        options={{
          headerShown: true,
          gestureEnabled: true,
          header: () => (
            <CustomHeader heading="Add preferences" hasBackButton />
          ),
        }}
      />
      <SStack.Screen
        name="FeeDetails"
        component={FeeDetail}
        options={{
          headerShown: true,
          gestureEnabled: true,
          header: () => (
            <CustomHeader heading="Add fee details" hasBackButton />
          ),
        }}
      />
      <SStack.Screen
        name="ScheduleDetails"
        component={ScheduleDetail}
        options={{
          headerShown: true,
          gestureEnabled: true,
          header: () => (
            <CustomHeader heading="Create schedule" hasBackButton />
          ),
        }}
      />
      <SStack.Screen
        name="BankDetails"
        component={BankDetail}
        options={{
          headerShown: true,
          gestureEnabled: true,
          header: () => (
            <CustomHeader heading="Add bank details" hasBackButton />
          ),
        }}
      /> */}
    </SStack.Navigator>
  );
}

export function TempDeleteScreen() {
  const { logOut } = useAuth();

  const [showModal, setShowModal] = useState(false);

  const DeleteModal = () => {
    return (
      <View
        style={[
          modalStyles.backdrop,
          {
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <View
          style={{
            backgroundColor: "white",
            padding: 20,
            maxWidth: "85%",
            maxHeight: "55%",
            borderRadius: 10,
            gap: 16,
          }}
        >
          <ScrollView>
            <Typography variant="H_SM">Delete Account</Typography>
            <Typography variant="P_MD">{gbgText}</Typography>
          </ScrollView>

          <View
            style={{
              flexDirection: "row",
              gap: 12,
              justifyContent: "space-between",
            }}
          >
            <View style={{ flex: 1 }}>
              <Button
                onPress={() => {
                  setShowModal(false);
                }}
                variant="outline"
                label="Cancel"
                size="medium"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                onPress={() => {
                  Linking.openURL("https://www.120by80.com/remove-account");
                }}
                variant="text"
                size="medium"
              >
                <Typography
                  variant="P_MD"
                  fontWeight="SEMIBOLD"
                  color={colors.text.ERROR}
                >
                  Request delete
                </Typography>
              </Button>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={pageStyle.container}>
      <View
        style={{ flexDirection: "row", gap: spacing.SM, alignSelf: "stretch" }}
      >
        <View style={{ flex: 1 }}>
          <Button variant="text" onPress={() => setShowModal(true)}>
            <Typography
              variant="P_MD"
              fontWeight="REGULAR"
              color={colors.text.ERROR}
            >
              Delete Account
            </Typography>
          </Button>
        </View>

        <View style={{ flex: 1 }}>
          <Button variant="outline" label="Logout" onPress={() => logOut()} />
        </View>
      </View>
      {showModal && <DeleteModal />}
    </View>
  );
}
