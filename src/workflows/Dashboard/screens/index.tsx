import { useEffect } from "react";
import { Button, FlatList, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { pageStyle } from "shared/styles";
import { colors, spacing } from "design-constants";
import { Avatar, ChipSet, Divider, Typography } from "shared/components";
import { useNotification } from "shared/hooks";

import { useAppointments } from "../hooks";
import { AppointmentCard } from "../components";
import { ageCalculator } from "shared/helper";

import type { ApprovedUserStackParamList } from "navigations";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { ComponentProps } from "react";
// import { ErrorBoundary } from "react-error-boundary";

export function Dashboard({
  navigation,
}: NativeStackScreenProps<ApprovedUserStackParamList, "Dashboard">) {
  const insets = useSafeAreaInsets();
  const appointments = useAppointments();
  const redirectHandler = (
    patientName: string,
    patientId: number,
    currentStatus: string,
    visitId?: number
  ) => {
    if (!visitId) return;

    navigation.push("VisitFlow", {
      patientName,
      patientId,
      visitId,
      currentStatus,
    });
    // }
  };

  const { updatePermissionRequirement } = useNotification();
  useEffect(() => {
    // This is because ios testing is done on an actual device and they are able to
    // see this permission request as a forced request.
    if (Platform.OS === "ios") {
      updatePermissionRequirement("soft");
    } else {
      updatePermissionRequirement("hard");
    }
  }, [updatePermissionRequirement]);

  // TODO: Create an error boundary around the flatlist and allow the used to
  // manually trigger a reload of the data
  if (appointments.error) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Typography variant="P_MD" fontWeight="BOLD">
          We are unable to load your appointments at the moment, please check
          your internet connection and try again.
        </Typography>
        <Button title="Reload" onPress={() => appointments.reload()} />
      </View>
    );
  }

  return (
    <View style={pageStyle.container}>
      {/* TODO: Commented out until api is ready to provide this data */}
      {/* <View style={{ paddingTop: spacing.MD }}>
          <Accordion title="Today's Summary">
            <SummaryData />
          </Accordion>
        </View> */}
      <View
        style={{
          flexDirection: "row-reverse",
        }}
      >
        <Avatar
          size="SM"
          shape="square"
          onPress={() => navigation.push("TempDeleteScreen")}
        />
      </View>
      {/* <ErrorBoundary
          fallback={
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                borderColor: "red",
                borderWidth: 1,
              }}
            >
              <Typography variant="P_MD" fontWeight="BOLD">
                Error loading appointments
              </Typography>
            </View>
          }
        > */}
      <FlatList
        // TODO: implement pagination i.e. infinite scrolling
        data={appointments.data}
        refreshing={appointments.loading}
        onRefresh={appointments.reload}
        renderItem={({ item }) => (
          <AppointmentCard
            appointmentDetails={mapResponseToAppointmentDetails(item)}
            clickHandler={() =>
              redirectHandler(
                item.patient?.name,
                item.patient?.id,
                item.currentStatus || "",
                item.visitId
              )
            }
          />
        )}
        ItemSeparatorComponent={() => (
          <View style={{ paddingVertical: spacing.XSM }}>
            <Divider size="light" />
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom,
        }}
      />
      {/* </ErrorBoundary> */}
    </View>
  );
}

export function SummaryData() {
  return (
    <View style={{ gap: spacing.XSM, paddingVertical: spacing.XSM }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: spacing.MD,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: spacing.SM,
        }}
      >
        <ChipSet
          data={[
            { label: "Today", onClick: () => {} },
            { label: "This Week", onClick: () => {} },
            { label: "This Month", onClick: () => {} },
            { label: "This Year", onClick: () => {} },
          ]}
        />
      </ScrollView>
      <Divider size="standard" />
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "space-between",
          rowGap: spacing.LG,
          padding: spacing.XSM,
        }}
      >
        <View style={{ width: "45%" }}>
          <SummaryCard label="Online Consultations" value="10" />
        </View>
        <View style={{ width: "45%" }}>
          <SummaryCard label="New Patients" value="3" />
        </View>
        <View style={{ width: "45%" }}>
          <SummaryCard label="Pending Appointments" value="4" />
        </View>
        <View style={{ width: "45%" }}>
          <SummaryCard label="Follow-ups" value="1" />
        </View>
      </View>
    </View>
  );
}

export function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View
      style={{
        backgroundColor: colors.bg.BRAND_LIGHTEST,
        padding: spacing.XSM,
        flexDirection: "row",
        gap: spacing.XXSM,
        alignSelf: "stretch",
        alignItems: "center",
        minHeight: 64,
      }}
    >
      <View style={{ flexGrow: 1 }}>
        <Typography variant="P_SM" fontWeight="REGULAR">
          {label}
        </Typography>
      </View>
      <Typography variant="P_MD" fontWeight="BOLD">
        {value}
      </Typography>
    </View>
  );
}

/**
 * Maps the appointment response to the props required by the PatientCard
 * component.
 *
 * The typing here is intentional to avoid having to manually update the
 * types here every time the api response or the card component props are
 * updated.
 */
function mapResponseToAppointmentDetails(
  response: ReturnType<typeof useAppointments>["data"][number]
): ComponentProps<typeof AppointmentCard>["appointmentDetails"] {
  return {
    ...response,
    name: response.patient.name,
    imgUrl: response.patient.profilePhotoUrl,
    age: ageCalculator(response.patient.dob),
    gender: response.patient.gender.slice(0, 1).toUpperCase(),
    // TODO: change this once the api is revised
    symptoms: response.medicalComplaints?.join(", "),
    isAvailable: response.isAvailable,
    lastVisit: response.patient.lastCompletedVisitOn
      ? new Date(response.patient.lastCompletedVisitOn)
      : undefined,
    totalWaitingTime: response.totalWaitingTime
      ? Math.floor(response.totalWaitingTime / 60)
      : undefined,
    // isSOS,
  };
}
