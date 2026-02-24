import { StyleSheet, View } from "react-native";
import React, { useState } from "react";

import {
  Typography,
  InputField,
  StyledSwitch,
  Divider,
} from "shared/components";
import { colors, spacing } from "design-constants";
import type { UserPreference, PreferenceChangeHandler } from "../hooks";

type PreferenceItemProps = {
  heading: string;
  description: string;
  warning?: (value: boolean) => string;
  onChange: (value: boolean) => void;
  defaultValue: boolean;
  accessibilityLabel: string;
};

// TODO: Review if warning handling should be handled by parent instead?,
// which will however require changes in the parent component and the state
// management will have to be lifted up to the parent component.

/**
 * This component is responsible for rendering a single preference item
 * with a switch and a warning message if the warning prop is provided.
 * The warning prop must be a function that returns a string, and take the
 * toggle status as an argument.
 *
 * @example
 * <PreferenceItem
 *  heading="Share your patient notes"
 *  description="Do you wish to share the notes which you make regarding your case with other doctors which the patient consults"
 *  warning={(value) => value ? "Requiring vitals can lower the number of patients available for consultation" : ""}
 *  onChange={(value) => changeHandler("sharePatientNotes", value.toString())}
 *  defaultValue={preferenceData?.sharePatientNotes ?? false}
 * />
 */
const PreferenceItem = ({
  warning,
  onChange,
  defaultValue,
  ...props
}: PreferenceItemProps) => {
  const [warningText, setWarningText] = useState(
    () => warning?.(defaultValue) || ""
  );

  const changeHandler = (value: boolean) => {
    if (warning) {
      setWarningText(warning(value));
    }
    onChange(value);
  };

  return (
    <View>
      <View style={preferenceItemStyles.container}>
        <View style={preferenceItemStyles.textContainer}>
          <Typography variant="P_MD">{props.heading}</Typography>
          <Typography
            variant="P_XSM"
            fontWeight="REGULAR"
            color={colors.text.LABEL}
          >
            {props.description}
          </Typography>
        </View>
        <StyledSwitch
          defaultValue={defaultValue}
          onToggle={changeHandler}
          accessibilityLabel={props.accessibilityLabel}
        />
      </View>
      {warningText.length > 0 && (
        <Typography variant="P_XSM" color={colors.text.ERROR}>
          {warningText}
        </Typography>
      )}
    </View>
  );
};

// TODO: check that the accessibilityLabels on the switch allow for the user to
// know the current value of the switch

// The changeHandler type here is being defined since we are working with the
// state object
export function PreferenceDetailForm({
  changeHandler,
  preferenceData,
}: // TODO: add an isSubmitting prop to allow for the form to be disabled
{
  changeHandler: PreferenceChangeHandler;
  preferenceData?: UserPreference;
}) {
  return (
    <View style={{ flex: 1, gap: spacing.XSM }}>
      <PreferenceItem
        heading="Share your patient notes"
        description="Do you wish to share the notes which you make regarding your case with other doctors which the patient consults"
        onChange={(val) => changeHandler("sharePatientNotes", val)}
        defaultValue={preferenceData?.sharePatientNotes ?? false}
        accessibilityLabel="Share your patient notes switch"
      />
      <Divider size="light" />
      <PreferenceItem
        heading="Require vitals"
        description="Only handle cases where the vitals of the patient are available."
        warning={(v) =>
          v
            ? "Requiring vitals can lower the number of patients available for consultation"
            : ""
        }
        onChange={(val) => changeHandler("requireVitals", val)}
        defaultValue={preferenceData?.requireVitals ?? false}
        accessibilityLabel="Require patients to provide vitals switch"
      />
      <Divider size="light" />
      <PreferenceItem
        heading="Review patient feedback"
        description="Do you wish to review the feedback left by patients after their consultation"
        onChange={(val) => changeHandler("reviewPatientFeedback", val)}
        defaultValue={preferenceData?.reviewPatientFeedback ?? true}
        accessibilityLabel="Review patient feedback switch"
      />
      <Divider size="light" />
      <InputField
        id="breakDuration"
        labelText="Break duration (mins)"
        onChangeText={(value) => changeHandler("breakDuration", value)}
        placeholder="Enter break duration in minutes (e.g. 15)"
        variant="medium"
        defaultValue={preferenceData?.breakDuration}
      />
      <View>
        <InputField
          id="scheduleReminder"
          labelText="Schedule reminder (mins)"
          onChangeText={(value) => changeHandler("scheduleReminder", value)}
          placeholder="Enter reminder time in minutes (e.g. 30)"
          variant="medium"
          keyboardType="number-pad"
          defaultValue={preferenceData?.scheduleReminder}
        />
        <Typography
          variant="P_XSM"
          fontWeight="REGULAR"
          color={colors.text.LABEL}
        >
          The time at which a Whatsapp or SMS notification about your upcoming
          schedule is sent to you
        </Typography>
      </View>
    </View>
  );
}

const preferenceItemStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.MD,
  },
  textContainer: {
    flex: 1,
    flexGrow: 1,
  },
});
