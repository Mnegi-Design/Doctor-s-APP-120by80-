import React, { useCallback, useEffect, useRef } from "react";
import {
  type BottomTabNavigationOptions,
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

import { typographyStyles } from "shared/styles";
import { colors } from "design-constants";

import {
  CadeceusIcon,
  DiagnosisIcon,
  DocumentationIcon,
  MedicineIcon,
  PathologyIcon,
} from "../../shared/components/SvgIcons";

import { useVideoCall, useVisit } from "./hooks";
import { CustomHeader, StyledStatusBar, Toast } from "shared/components";
import { Diagnosis, Medicine, Note, PatientDetail, Tests } from "./screens";
// TODO: Move to a shared utility module instead
import { capitalize } from "workflows/Settings/components/ScheduleList";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { useCameraMic } from "shared/hooks";

import type { ApprovedUserStackParamList } from "navigations";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { ConsultationTabsParamList } from "./types";

const ConsultationTabs = createBottomTabNavigator<ConsultationTabsParamList>();

export function ConsultationTabsStack({
  navigation,
}: {
  navigation: NativeStackNavigationProp<
    ApprovedUserStackParamList,
    "VisitFlow"
  >;
}) {
  const { patientName, visitId } = useVisit().visitInfo;
  const { isOnCall } = useVideoCall();
  const { updatePermissionRequirement } = useCameraMic();

  const CustomAwareHeader = isOnCall
    ? undefined
    : () => (
        <CustomHeader heading={capitalize(patientName)} backHandler={goBack} />
      );
  const CustomAwareStyledStatusBar = isOnCall
    ? undefined
    : () => <StyledStatusBar />;

  const timerId = useRef<ReturnType<typeof setTimeout>>(null);

  const goBack = useCallback(() => {
    // Prevent multiple simultaneous back requests
    if (timerId.current) {
      return;
    }

    AsyncStorage.getItem(`submissionData_${visitId}`).then((data) => {
      if (data) {
        Toast.show({
          type: "info",
          text1: "Saving data...",
          text2: "Click here to proceed without saving",
          onPress: () => {
            AsyncStorage.removeItem(`submissionData_${visitId}`).then(() => {
              if (timerId.current) {
                clearTimeout(timerId.current);
                timerId.current = null;
              }
              navigation.goBack();
              Toast.hide();
            });
          },
          visibilityTime: 3000,
        });
        timerId.current = setTimeout(() => {
          timerId.current = null;
          navigation.goBack();
        }, 3000);
      } else {
        navigation.goBack();
      }
    });
  }, [visitId, navigation]);

  useEffect(() => {
    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
        timerId.current = null;
      }
    };
  }, []);

  useEffect(() => {
    updatePermissionRequirement("hard");
  }, [updatePermissionRequirement]);

  return (
    <ConsultationTabs.Navigator
      screenOptions={consultationTabScreenOptions}
      initialRouteName="Details"
    >
      <ConsultationTabs.Screen
        name="Details"
        component={PatientDetail}
        options={{
          headerShown: !isOnCall,
          header: CustomAwareHeader,
          tabBarIcon: () => <DocumentationIcon />,
        }}
      />
      <ConsultationTabs.Screen
        name="Diagnosis"
        component={Diagnosis}
        options={{
          headerShown: !isOnCall,
          header: CustomAwareStyledStatusBar,
          tabBarIcon: () => <CadeceusIcon />,
        }}
      />
      <ConsultationTabs.Screen
        name="Medicine"
        component={Medicine}
        options={{
          headerShown: !isOnCall,
          header: CustomAwareStyledStatusBar,
          tabBarIcon: () => <MedicineIcon />,
        }}
      />
      <ConsultationTabs.Screen
        name="Note"
        component={Note}
        options={{
          headerShown: !isOnCall,
          header: CustomAwareStyledStatusBar,
          tabBarIcon: () => <DiagnosisIcon />,
        }}
      />
      <ConsultationTabs.Screen
        name="Tests"
        component={Tests}
        options={{
          headerShown: !isOnCall,
          header: CustomAwareStyledStatusBar,
          tabBarIcon: () => <PathologyIcon />,
        }}
      />
    </ConsultationTabs.Navigator>
  );
}

const consultationTabScreenOptions: BottomTabNavigationOptions = {
  headerShown: false,
  tabBarHideOnKeyboard: true,
  tabBarLabelStyle: {
    ...typographyStyles.L_MD,
  },
  tabBarActiveTintColor: colors.text.BRAND_LIGHT,
  tabBarInactiveTintColor: colors.text.ICON,
  tabBarActiveBackgroundColor: colors.bg.BRAND_PRESSED,
  tabBarInactiveBackgroundColor: colors.bg.PRIMARY,
  tabBarStyle: {
    backgroundColor: colors.bg.PRIMARY,
  },
  // tabBarBackground: () => (
  //   <BlurView
  //     tint="light"
  //     intensity={100}
  //     style={StyleSheet.absoluteFill}
  //   />
  // ),
  animation: "shift",
};
