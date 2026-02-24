import { Platform, Pressable, View } from "react-native";
import { createStackNavigator } from "@react-navigation/stack";
import { useNavigation } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";

import { useVideoCall, VideoCallProvider, VisitProvider } from "./hooks";
import { ConsultationTabsStack } from "./Consultation.stack";

import {
  Documents,
  PatientDetail,
  Vital,
  Complaints,
  DoctorNotes,
  PrescriptionReview,
} from "./screens";
import { CustomHeader, Typography } from "shared/components";
import { capitalize } from "shared/helper";

import type { VisitStackParamList, ApprovedUserStackParamList } from "./types";
import { colors, spacing } from "design-constants";
import { CallStreamView } from "./components";

const VisitStackN = createStackNavigator<VisitStackParamList>();

/**
 * The stack itself loads the visit tab navigator when the visit can be
 * consulted. Otherwise, it loads the patient review screen.
 */
export function VisitStack({ route }: ApprovedUserStackParamList<"VisitFlow">) {
  const { visitId, patientId, patientName, currentStatus } = route.params;

  return (
    <VisitProvider
      visitInfo={{ visitId, patientId, patientName, currentStatus }}
    >
      <VideoCallProvider currentFlowboardStatus={currentStatus}>
        <IntegratedCallingStack patientName={patientName} />
      </VideoCallProvider>
    </VisitProvider>
  );
}

function IntegratedCallingStack({ patientName }: { patientName: string }) {
  const { canStartCall, isOnCall } = useVideoCall();

  return (
    <View style={{ flex: 1, height: "100%", width: "100%" }}>
      <CallStreamView />
      <VisitStackN.Navigator>
        {canStartCall && (
          <>
            <VisitStackN.Screen
              name="ConsultationOverview"
              options={{
                headerShown: false,
                animation: "slide_from_right",
              }}
              component={ConsultationTabsStack}
            />
            <VisitStackN.Screen
              name="PrescriptionReview"
              options={{
                headerShown: true,
                header: isOnCall
                  ? () => <InCallHeader heading="Review & Save" />
                  : () => <CustomHeader heading="Review & Save Prescription" />,
                animation: "slide_from_bottom",
              }}
              component={PrescriptionReview}
            />
          </>
        )}
        {!canStartCall && (
          <VisitStackN.Screen
            name="PatientReview"
            options={{
              headerShown: true,
              header: () => <CustomHeader heading={capitalize(patientName)} />,
              animation: "slide_from_right",
            }}
            component={PatientDetail}
          />
        )}
        <VisitStackN.Screen
          name="DoctorNotes"
          options={{
            headerShown: true,
            header: isOnCall
              ? () => <InCallHeader />
              : () => <CustomHeader heading="Doctor notes" />,
            animation: "slide_from_right",
          }}
          component={DoctorNotes}
        />
        <VisitStackN.Screen
          name="Complaints"
          options={{
            headerShown: true,
            header: isOnCall
              ? () => <InCallHeader />
              : () => <CustomHeader heading="Complaints" />,
            animation: "slide_from_right",
          }}
          component={Complaints}
        />
        <VisitStackN.Screen
          name="Documents"
          options={{
            headerShown: true,
            header: isOnCall
              ? () => <InCallHeader />
              : () => <CustomHeader heading="Documents" />,
            animation: "slide_from_right",
          }}
          component={Documents}
        />
        <VisitStackN.Screen
          name="Vital"
          options={{
            headerShown: true,
            header: isOnCall
              ? () => <InCallHeader />
              : () => <CustomHeader heading="Vital" />,
            animation: "slide_from_right",
          }}
          component={Vital}
        />
      </VisitStackN.Navigator>
    </View>
  );
}

// TODO: move this to component instead
function InCallHeader({
  heading,
  noBack = false,
  accessibilityLabel,
}: {
  heading?: string;
  noBack?: boolean;
  accessibilityLabel?: string;
}) {
  const navigation = useNavigation();
  return (
    <View>
      <View
        style={{
          minHeight: 48,
          maxHeight: 72,
          backgroundColor: colors.bg.PRIMARY,
          paddingHorizontal: spacing.MD,
          flexDirection: "row",
          // gap, paddingVertical are split out to allow for the back button to
          // have a larger hit area
        }}
      >
        {!noBack && (
          <Pressable
            style={{
              alignSelf: "center",
              minHeight: 40,
              minWidth: 40,
              paddingRight: spacing.XSM,
              paddingVertical: spacing.XSM,
            }}
            onPress={() => navigation.goBack()}
            accessibilityLabel={accessibilityLabel || "Previous screen"}
          >
            <MaterialIcons
              name={Platform.OS === "ios" ? "arrow-back-ios" : "arrow-back"}
              size={28}
              color={colors.text.BRAND}
            />
          </Pressable>
        )}
        <View style={{ paddingVertical: spacing.XSM }}>
          {heading && (
            <Typography
              variant="H_MD"
              fontWeight="MEDIUM"
              color={colors.text.BRAND}
              style={{ textAlignVertical: "center" }}
            >
              {heading}
            </Typography>
          )}
        </View>
      </View>
    </View>
  );
}
