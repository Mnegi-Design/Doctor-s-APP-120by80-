import { Pressable, StyleSheet, View } from "react-native";

import { spacing, colors } from "design-constants";
import { Avatar, Presentation, Typography } from "shared/components";
import {
  capitalize,
  isToday,
  safelyFormatDate,
  safelyFormattedDistanceToNow,
} from "shared/helper";
import { statusColorMap } from "./statusColorMap";

interface AppointmentCardProps {
  appointmentDetails: {
    // required properties
    id: string | number;
    name: string;
    age: string;
    gender: string;
    status: string;
    // optional properties
    appointmentDatetime?: string;
    imgUrl?: React.ComponentProps<typeof Avatar>["source"];
    isSos?: boolean;
    symptoms?: string;
    isAvailable?: boolean;
    lastVisit?: Date;
    arrivedAt?: string;
    totalWaitingTime?: number;
    currentStatus?: keyof typeof statusColorMap;
  };
  clickHandler: () => void;
}

export function AppointmentCard({
  appointmentDetails,
  clickHandler,
}: AppointmentCardProps) {
  // Cursor want me to learn another language I think?
  // 如果totalWaitingTime是undefined，或者status是cancelled，则不显示waiting time

  // only show waiting time if the appointment is not cancelled
  const showWaitingTime =
    appointmentDetails.totalWaitingTime !== undefined &&
    appointmentDetails.status.toLowerCase() !== "cancelled";
  const showDate =
    appointmentDetails.appointmentDatetime !== undefined &&
    !isToday(appointmentDetails.appointmentDatetime);

  return (
    <Pressable onPress={clickHandler}>
      <View style={styles.container}>
        <Avatar
          size="LG"
          shape="square"
          source={appointmentDetails.imgUrl}
          onlineIndicator={true}
          isOnline={appointmentDetails.isAvailable}
        />
        <View style={styles.content}>
          <PatientInfo
            name={appointmentDetails.name}
            age={appointmentDetails.age}
            gender={appointmentDetails.gender}
          />
          <View style={styles.row}>
            <SymptomSection
              symptoms={appointmentDetails.symptoms}
              lastVisit={appointmentDetails.lastVisit}
              totalWaitingTime={appointmentDetails.totalWaitingTime}
              showWaitingTime={showWaitingTime}
            />

            <StatusSection
              isSos={appointmentDetails.isSos}
              showDate={showDate}
              appointmentDatetime={
                appointmentDetails.appointmentDatetime
                  ? new Date(appointmentDetails.appointmentDatetime)
                  : undefined
              }
              currentStatus={appointmentDetails.currentStatus}
            />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

interface PatientInfoProps {
  name: string;
  age: string;
  gender: string;
}

function PatientInfo({ name, age, gender }: PatientInfoProps) {
  return (
    <View style={styles.row}>
      <View style={styles.primaryContent}>
        <Typography
          variant="H_XXSM"
          fontWeight="SEMIBOLD"
          ellipsizeMode="tail"
          numberOfLines={1}
        >
          {/* TODO: Create a helper method to create an acronym from the name */}
          {capitalize(name)}
        </Typography>
      </View>
      <Typography variant="L_LG" color={colors.text.LABEL}>
        {age}/{gender}
      </Typography>
    </View>
  );
}

interface SymptomSectionProps {
  symptoms?: string;
  lastVisit?: Date;
  totalWaitingTime?: number;
  showWaitingTime?: boolean;
}

function SymptomSection({
  symptoms,
  lastVisit,
  totalWaitingTime,
  showWaitingTime,
}: SymptomSectionProps) {
  return (
    <View style={{ ...styles.primaryContent, gap: spacing.SM }}>
      <View>
        <Typography
          variant="L_LG"
          fontWeight="REGULAR"
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {symptoms || "None reported"}
        </Typography>
      </View>
      <View style={{ ...styles.row, gap: spacing.SM }}>
        <Presentation.VerticalLabelValue
          label="Last Consulted"
          value={
            lastVisit ? safelyFormattedDistanceToNow(lastVisit) : "New Patient"
          }
        />
        {showWaitingTime && (
          <Presentation.VerticalLabelValue
            label="Waiting"
            value={`${totalWaitingTime} mins`}
          />
        )}
      </View>
    </View>
  );
}

interface StatusSectionProps {
  isSos?: boolean;
  showDate?: boolean;
  appointmentDatetime?: Date;
  currentStatus?: keyof typeof statusColorMap;
}

function StatusSection({
  isSos,
  showDate,
  appointmentDatetime,
  currentStatus,
}: StatusSectionProps) {
  return (
    <View style={styles.statusContainer}>
      {isSos && (
        <Typography variant="L_SM" fontWeight="BOLD" color={colors.text.ERROR}>
          SOS
        </Typography>
      )}
      {showDate && (
        <Typography
          variant="L_LG"
          fontWeight="REGULAR"
          color={colors.text.PLACEHOLDER}
        >
          {safelyFormatDate(appointmentDatetime)}
        </Typography>
      )}
      {currentStatus && (
        <Typography
          variant="L_SM"
          fontWeight="SEMIBOLD"
          color={statusColorMap[currentStatus]}
        >
          {currentStatus}
        </Typography>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing.XSM,
    alignSelf: "stretch",
    alignItems: "center",
  },
  content: {
    paddingVertical: spacing.XSM,
    gap: spacing.XXSM,
    flex: 1,
  },
  row: {
    flexDirection: "row",
    gap: spacing.XSM,
    alignItems: "center",
  },
  primaryContent: {
    flex: 1,
    gap: spacing.XXSM,
    alignSelf: "stretch",
  },
  statusContainer: {
    gap: spacing.XXSM,
    height: "100%",
    alignItems: "flex-end",
  },
});
