import { View } from "react-native";
import React, { useEffect, useState } from "react";

import { Button, Typography } from "shared/components";
import { colors } from "design-constants";

const OTP_TIMER = 30;

export const ResendOtp = ({
  resendHandler,
}: {
  resendHandler: () => Promise<{ message: string } | void>;
}) => {
  const [resendOtpTimer, setResendOtpTimer] = useState(OTP_TIMER);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendOtpTimer > 0) {
      interval = setInterval(() => {
        setResendOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [resendOtpTimer]);

  const canRequestOtp = resendOtpTimer === 0;

  const handleResendOTP = async () => {
    if (canRequestOtp) {
      setIsSubmitting(true);
      try {
        const response = await resendHandler();
        if (response?.message) {
          // TODO: Should not have happened, this page shouldn't have showed up
          // from the invalid stack
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsSubmitting(false);
        setResendOtpTimer(OTP_TIMER);
      }
    }
  };

  return (
    <View>
      <Typography
        variant="L_LG"
        fontWeight="SEMIBOLD"
        align="center"
        color={colors.text.LABEL}
      >
        Didn't receive the OTP?
      </Typography>
      {canRequestOtp ? (
        <View>
          <Button
            label="Resend OTP"
            disabled={isSubmitting}
            onPress={handleResendOTP}
            variant="text"
          />
        </View>
      ) : (
        <Typography
          color={colors.text.BRAND}
          align="center"
          fontWeight={"REGULAR"}
          variant={"P_LG"}
        >
          {`Resend OTP in ${resendOtpTimer} seconds`}
        </Typography>
      )}
    </View>
  );
};
