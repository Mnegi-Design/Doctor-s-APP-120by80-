import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Typography, Accordion } from "shared/components";
import { colors, spacing } from "design-constants";
import { MaterialIcons } from "@expo/vector-icons";
import type { Day, ExistingSession, WeekSchedule } from "../hooks";

// TODO: Move this to a shared util file
export function capitalize(str: string) {
  return str[0].toUpperCase() + str.slice(1);
}

/**
 * This component renders the schedule of a user as a list of accordions
 * with the days of the week as the title and the sessions as the content
 *
 * @param editHandler - A function that handles the edit action for a session,
 * it will receive the day and the session details
 * @param schedule - The weekly schedule of the user, this should be an object
 * that contains all the days of the week and **No day should be missing**
 */
export const ScheduleList = ({
  editHandler,
  schedule,
}: {
  editHandler: (day: Day, slot: ExistingSession) => void;
  schedule: WeekSchedule;
}) => {
  return (
    <View style={{ gap: spacing.XLG }}>
      {Object.entries(schedule).map(([day, slots]) => (
        <Accordion
          title={capitalize(day)}
          subTitle={`${slots.length} slots`}
          key={day}
          disabled={slots.length === 0}
        >
          <View style={accordionContent.container}>
            <DaySchedule
              sessions={slots}
              editHandler={(slot) => editHandler(day as Day, slot)}
              accessibilityLabel={`Edit ${day} schedule`}
            />
          </View>
        </Accordion>
      ))}
    </View>
  );
};

function DaySchedule({
  sessions,
  editHandler = () => {},
  accessibilityLabel,
}: {
  sessions: ExistingSession[];
  editHandler: (slot: ExistingSession) => void;
  accessibilityLabel?: string;
}) {
  return (
    <View style={{ gap: spacing.XSM }}>
      {sessions.map((session, index) => (
        // NOTE: The vertical padding is being applied at each element to ensure a
        // greater clickable area for the edit button
        <View key={index} style={{ flexDirection: "row" }}>
          <View style={elementPadding}>
            <Typography
              variant="P_LG"
              fontWeight="REGULAR"
              color={colors.text.LABEL}
            >
              {/* TEXT here can be changed to "Shift" instead after feedback */}
              Slot {index + 1}
            </Typography>
          </View>
          <View style={[elementPadding, { flex: 1 }]}>
            <Typography variant="P_LG" fontWeight="SEMIBOLD" align="center">
              {session.start} - {session.end}
            </Typography>
          </View>
          <Pressable
            onPress={() => editHandler(session)}
            accessibilityLabel={accessibilityLabel}
            style={({ pressed }) => ({
              opacity: pressed ? 0.5 : 1,
            })}
          >
            <View style={[editArea.container, elementPadding]}>
              <Typography
                variant="P_LG"
                fontWeight="REGULAR"
                color={colors.text.LABEL}
              >
                {session.breaks} {session.breaks === 1 ? "break" : "breaks"}
              </Typography>
              <MaterialIcons
                name={"edit"}
                size={16}
                color={colors.text.PRIMARY}
              />
            </View>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

const elementPadding = { paddingVertical: spacing.XSM };

const editArea = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.XXSM,
  },
});

const accordionContent = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.SM,
    paddingVertical: spacing.XSM,
  },
});
