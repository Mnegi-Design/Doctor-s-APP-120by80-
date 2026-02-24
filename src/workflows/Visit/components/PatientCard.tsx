import React, { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { Avatar, Typography } from "shared/components";
import {
  ageCalculator,
  capitalize,
  isToday,
  safelyFormattedDistanceToNow,
} from "shared/helper";
import { spacing, colors } from "design-constants";
import { iconStyles } from "shared/styles";

interface PatientCardProps {
  patient: {
    id: number;
    title?: string;
    name: string;
    gender: string;
    dob: string;
    profilePhotoUrl?: string;
    lastVisitCompletedOn?: string;
    isSos?: boolean;
    isAvailable?: boolean;
  };
  videoCallHandler?: () => void;
}

/**
 * This patient card is used in the patient review screen and doesn't contain
 * the patient's name, as the name is rendered in the header of the screen.
 * Additionally, this renders a video-call icon if a video-call handler is
 * provided.
 */
export const PatientCard = ({
  patient,
  videoCallHandler,
}: PatientCardProps) => {
  const [isVideoCallPressed, setIsVideoCallPressed] = useState(false);
  let lastConsultedText = undefined;
  if (patient.lastVisitCompletedOn) {
    lastConsultedText = isToday(patient.lastVisitCompletedOn)
      ? "consulted earlier today"
      : `consulted ${safelyFormattedDistanceToNow(
          patient.lastVisitCompletedOn
        )}`;
  }

  return (
    <View style={styles.container}>
      <View style={styles.patientInfo}>
        <Avatar
          size="MD"
          shape="square"
          source={patient.profilePhotoUrl}
          onlineIndicator={true}
          isOnline={patient.isAvailable}
        />
        <View style={styles.content}>
          <Typography
            variant="P_MD"
            fontWeight="MEDIUM"
            color={colors.text.PRIMARY}
          >
            {ageCalculator(patient.dob)}/
            {capitalize(patient.gender.slice(0, 1))}
          </Typography>
          {lastConsultedText && (
            <Typography variant="P_SM" color={colors.text.LABEL}>
              {lastConsultedText}
            </Typography>
          )}
        </View>
      </View>
      <View style={styles.iconContainer}>
        {patient.isSos && (
          <Typography
            variant="L_SM"
            fontWeight="BOLD"
            color={colors.text.ERROR}
          >
            SOS
          </Typography>
        )}
      </View>
      {videoCallHandler && (
        <Pressable
          onPress={() => {
            setIsVideoCallPressed(true);
            videoCallHandler();
            // Safety reset: ensures button is re-enabled if call fails or UI doesn't update
            setTimeout(() => {
              setIsVideoCallPressed(false);
            }, 5000);
          }}
          disabled={isVideoCallPressed}
          style={({ pressed }) => [
            {
              opacity: pressed ? 0.5 : 1,
            },
          ]}
        >
          <MaterialIcons
            name="videocam"
            color={colors.text.BRAND}
            size={48}
            style={iconStyles.outline}
            accessibilityLabel="Start video call"
          />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "space-between",
    alignItems: "center",
    alignSelf: "stretch",
    flexDirection: "row",
    gap: spacing.XSM,
  },
  patientInfo: {
    minWidth: "55%",
    alignItems: "center",
    gap: spacing.XSM,
    flexDirection: "row",
  },
  content: {
    flexGrow: 1,
    flex: 1,
  },
  iconContainer: {
    minWidth: "10%",
    gap: spacing.XXSM,
    alignSelf: "stretch",
    alignItems: "flex-start",
  },
});
