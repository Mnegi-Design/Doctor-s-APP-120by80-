import { StyleSheet, TextInput, View } from "react-native";
import React, { useRef, useState } from "react";
import { colors, borderRadius, spacing } from "design-constants";
import { Typography } from "shared/components";
import { typographyStyles } from "shared/styles";

interface OtpInputProps {
  onChange: (otp: string) => void;
  label: string;
  description?: string;
  otpLength?: number;
  error?: string;
}

/** TODO: Make the styling work with dynamic count of otp */
export function OtpInput({
  onChange,
  label,
  description,
  otpLength,
  error,
}: OtpInputProps) {
  const otpSize = otpLength || 4;
  const [focusedInput, setFocusedInput] = useState<number | null>(null);
  const [otp, setOtp] = useState(new Array(otpSize).fill(""));

  const refs = Array.from({ length: otpSize }, () =>
    useRef<TextInput | null>(null)
  );

  const focusNext = (index: number, text: string) => {
    //TODO: if last input is filled then
    // hide the keyboard
    if (text.length === 1 && index !== 3) {
      refs[index + 1].current?.focus();
    } else if (text.length === 0 && index !== 0) {
      refs[index - 1].current?.focus();
    }
  };

  const handleOTPChange = (index: number, text: string) => {
    // if input is not a digit then provide an error
    const newOtp = [...otp];
    newOtp[index] = text;
    onChange(newOtp.join(""));
    setOtp(newOtp);
    focusNext(index, text);
  };

  return (
    <View style={{ gap: spacing.XSM }}>
      <Typography
        variant="P_LG"
        fontWeight="SEMIBOLD"
        color={colors.text.LABEL}
      >
        {label}
      </Typography>
      <View style={styles.otpContainer}>
        {otp.map((_, index) => (
          <TextInput
            key={index}
            ref={refs[index]}
            onChangeText={(text) => handleOTPChange(index, text)}
            keyboardType="numeric"
            maxLength={1}
            onFocus={() => setFocusedInput(index)}
            onBlur={() => setFocusedInput(null)}
            style={[
              styles.otpInput,
              focusedInput === index && {
                borderColor: colors.border.BRAND,
                borderWidth: 2,
              },
            ]}
          />
        ))}
      </View>
      {error && (
        <Typography variant="L_MD" color={colors.text.ERROR}>
          {error}
        </Typography>
      )}
      {description && (
        <Typography variant="L_MD" color={colors.text.LABEL}>
          {description}
        </Typography>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  otpInput: {
    color: colors.text.PRIMARY,
    width: 64,
    height: 64,
    flexShrink: 0,
    borderRadius: borderRadius.XSM,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    textAlign: "center",
    ...typographyStyles.H_LG,
  },
  otpContainer: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
});
