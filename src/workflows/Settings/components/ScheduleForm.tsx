import { Pressable, StyleSheet, View, useWindowDimensions } from "react-native";
import React, { useState } from "react";
import { MaterialIcons } from "@expo/vector-icons";

import { spacing, colors } from "design-constants";
import {
  Typography,
  InputField,
  Checkbox,
  StyledDropdown,
  Button,
} from "shared/components";
import { capitalize } from "./ScheduleList";
import {
  days,
  type ScheduleChangeHandler,
  type ExistingSession,
  type Day,
} from "../hooks";

interface ScheduleFormProps {
  deleteHandler: () => void;
  changeHandler: ScheduleChangeHandler;
  breakDuration: number;
  averageConsultationDuration: number;
  defaultData?: { day: Day } & ExistingSession;
}

export function ScheduleForm({
  deleteHandler,
  changeHandler,
  breakDuration,
  averageConsultationDuration,
  defaultData,
}: ScheduleFormProps) {
  const [dayOptionsOpen, setDayOptionsOpen] = useState(false);
  const [dayOptions, setDayOptions] = useState(() =>
    days.map((day) => ({
      label: capitalize(day),
      value: day,
    }))
  );
  const [selectedDay, setSelectedDay] = useState(defaultData?.day ?? null);

  // TODO: Update this
  // const totalDuration = endTime - startTime;
  const totalDuration = 120;

  const [breakCount, setBreakCount] = useState(defaultData?.breaks ?? 0);
  const breakCountUpdater = (count: number) => {
    setBreakCount(count);
    changeHandler("breaks", count);
  };

  const decrementHandler = () => {
    if (breakCount === 0) return;
    const newCount = breakCount - 1;
    breakCountUpdater(newCount);
  };

  const incrementHandler = () => {
    if (breakCount * breakDuration >= totalDuration) return;
    const newCount = breakCount + 1;
    breakCountUpdater(newCount);
  };

  return (
    <View style={formStyles.container}>
      <View style={[formStyles.row, { zIndex: 2 }]}>
        <Typography
          variant="P_LG"
          fontWeight="SEMIBOLD"
          color={colors.text.LABEL}
        >
          Day
        </Typography>
        <View style={{ width: "45%" }}>
          <StyledDropdown
            labelText=""
            placeholder="Select day"
            open={dayOptionsOpen}
            setOpen={setDayOptionsOpen}
            items={dayOptions}
            setItems={setDayOptions}
            multiple={false}
            value={selectedDay}
            setValue={(value) => setSelectedDay(value)}
          />
        </View>
      </View>
      {/* TODO: Move these out to their own component to ensure better validation and error handling
       * also ensure to handle case of multi day schedule, i.e starting at 22:00 and ending on 1am
       */}
      <View style={formStyles.row}>
        <Typography
          variant="P_LG"
          fontWeight="SEMIBOLD"
          color={colors.text.LABEL}
        >
          Start Time
        </Typography>
        <View style={{ width: "45%" }}>
          <InputField
            id="startDate"
            labelText=""
            onChangeText={(text) => changeHandler("start", text)}
            placeholder="HH:MM"
            variant="medium"
            defaultValue={defaultData?.start}
          />
        </View>
      </View>
      <View style={formStyles.row}>
        <Typography
          variant="P_LG"
          fontWeight="SEMIBOLD"
          color={colors.text.LABEL}
        >
          End Time
        </Typography>
        <View style={{ width: "45%" }}>
          <InputField
            id="startDate"
            labelText=""
            onChangeText={(text) => changeHandler("end", text)}
            placeholder="HH:MM"
            variant="medium"
            defaultValue={defaultData?.end}
          />
        </View>
      </View>
      <BreakTimeInput
        breakCount={breakCount}
        decrementHandler={decrementHandler}
        incrementHandler={incrementHandler}
        breakDuration={breakDuration}
        maxBreaks={Math.floor(totalDuration / breakDuration)}
      />
      {totalDuration && (
        <View style={formStyles.row}>
          <Typography
            variant="P_LG"
            fontWeight="SEMIBOLD"
            color={colors.text.LABEL}
          >
            Expected Consultations
          </Typography>
          <Typography align="center" variant="P_LG" color={colors.text.LABEL}>
            {Math.floor(
              (totalDuration - breakCount * breakDuration) /
                averageConsultationDuration
            )}
          </Typography>
        </View>
      )}
      {defaultData ? (
        <DeleteSchedule deleteHandler={deleteHandler} />
      ) : (
        <RepeatSlots onChange={(dys) => changeHandler("repeatsOn", dys)} />
      )}
    </View>
  );
}

export function FormButtons({
  cancelHandler,
  submitHandler,
  cancelLabel,
  submitLabel,
  disabled,
}: {
  cancelHandler: () => void;
  submitHandler: () => void;
  submitLabel: string;
  cancelLabel?: string;
  disabled?: boolean;
}) {
  return (
    <View style={formStyles.submitButtonRow}>
      <View style={{ width: "46%" }}>
        <Button
          onPress={cancelHandler}
          variant="outline"
          size="small"
          label={cancelLabel ?? "Cancel"}
        />
      </View>
      <View style={{ width: "46%" }}>
        <Button
          onPress={submitHandler}
          disabled={disabled}
          variant="filled"
          size="small"
          label={submitLabel}
        />
      </View>
    </View>
  );
}

/**
 * Here sessionDuration and breakDuration must be provided in minutes
 */
function BreakTimeInput({
  breakCount,
  decrementHandler,
  incrementHandler,
  breakDuration,
  maxBreaks,
}: {
  breakCount: number;
  decrementHandler: () => void;
  incrementHandler: () => void;
  breakDuration: number;
  maxBreaks: number;
}) {
  const decrementDisabled = breakCount === 0;
  const incrementDisabled = breakCount >= maxBreaks;

  return (
    <View style={formStyles.row}>
      <Typography
        variant="P_LG"
        fontWeight="SEMIBOLD"
        color={colors.text.LABEL}
      >
        Break Time
      </Typography>
      <View style={breakInputStyles.infoContainer}>
        <Typography variant="P_LG" color={colors.text.LABEL}>
          {breakCount * breakDuration} mins
        </Typography>
        <View style={breakInputStyles.buttonsContainer}>
          <Pressable
            onPress={decrementHandler}
            style={({ pressed }) => [
              styles.iconButton,
              { opacity: pressed ? 0.5 : 1 },
            ]}
            accessibilityLabel={`reduce breaks`}
            disabled={decrementDisabled}
          >
            <MaterialIcons
              name={"remove-circle-outline"}
              size={32}
              color={
                decrementDisabled ? colors.text.DISABLED : colors.text.ERROR
              }
            />
          </Pressable>
          <Pressable
            onPress={incrementHandler}
            style={({ pressed }) => [
              styles.iconButton,
              { opacity: pressed ? 0.5 : 1 },
            ]}
            accessibilityLabel={`increase breaks`}
            disabled={incrementDisabled}
          >
            <MaterialIcons
              name={"add-circle-outline"}
              size={32}
              color={
                incrementDisabled ? colors.text.DISABLED : colors.text.BRAND
              }
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function RepeatSlots({ onChange }: { onChange: (days: string[]) => void }) {
  const { width: deviceWidth } = useWindowDimensions();

  // a state of boolean array to track which days are selected
  const [selectedDays, setSelectedDays] = useState<boolean[]>(
    new Array(days.length).fill(false)
  );

  const updateSelectedDays = (index: number, val: boolean) => {
    const newSelectedDays = [...selectedDays];
    newSelectedDays[index] = val;
    setSelectedDays(newSelectedDays);
    onChange(days.filter((_, index) => newSelectedDays[index]));
  };

  // TODO: assess if below 360 width, the checkbox shouldn't be shown to the user
  return (
    <View style={{ alignSelf: "stretch", gap: spacing.XSM }}>
      <Typography
        variant="P_LG"
        fontWeight="SEMIBOLD"
        color={colors.text.LABEL}
      >
        Repeats on
      </Typography>
      <View
        style={{ flexDirection: "row", alignSelf: "stretch", gap: spacing.SM }}
      >
        {days.map((day, index) => (
          <View
            key={day}
            style={deviceWidth > 360 ? { minWidth: 40 } : undefined}
          >
            <Checkbox
              onPress={(val) => updateSelectedDays(index, val)}
              label={capitalize(day.slice(0, 3))}
              defaultChecked={selectedDays[index]}
              labelOrientation="vertical"
            />
          </View>
        ))}
      </View>
    </View>
  );
}

function DeleteSchedule({ deleteHandler }: { deleteHandler: () => void }) {
  return (
    <View style={formStyles.row}>
      <Typography
        variant="P_LG"
        fontWeight="SEMIBOLD"
        color={colors.text.LABEL}
      >
        Delete schedule
      </Typography>
      <Pressable
        onPress={deleteHandler}
        style={({ pressed }) => [
          styles.iconButton,
          { opacity: pressed ? 0.5 : 1 },
        ]}
      >
        <MaterialIcons name={"delete"} size={32} color={colors.text.ERROR} />
      </Pressable>
    </View>
  );
}

const formStyles = StyleSheet.create({
  row: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  container: {
    gap: spacing.LG,
    alignSelf: "stretch",
  },
  submitButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignSelf: "stretch",
  },
});

// TODO: Make this a shared style
const styles = StyleSheet.create({
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
});

const breakInputStyles = StyleSheet.create({
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing.HG,
  },
  buttonsContainer: {
    flexDirection: "row",
    gap: spacing.SM,
    alignItems: "center",
  },
  button: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
});
