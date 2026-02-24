import { View } from "react-native";
import React from "react";

import { colors, spacing } from "design-constants";
import { Typography, InputField, Checkbox } from "shared/components";
import RupeeCurrency from "shared/components/SvgIcons/RupeeCurrency";

import { type FeeDetail, type FeeChangeHandler } from "../hooks";

export function FeeDetailForm({
  changeHandler,
  feeData,
}: {
  changeHandler: FeeChangeHandler;
  feeData: FeeDetail;
}) {
  return (
    <View style={{ gap: spacing.XLG }}>
      <InputField
        id="consultFee"
        labelText="Consultation Fee"
        onChangeText={(value) => changeHandler("consultFee", value)}
        placeholder="Enter fee for a consultation"
        variant="medium"
        keyboardType="numeric"
        returnKeyType="done"
        defaultValue={feeData.consultFee}
        rightIcon={<RupeeCurrency width={24} height={24} />}
      />
      <View>
        <InputField
          id="feeValidity"
          labelText="Fee validity"
          onChangeText={(value) => changeHandler("feeValidity", value)}
          placeholder="Validity in days"
          variant="medium"
          keyboardType="numeric"
          returnKeyType="done"
          defaultValue={feeData.feeValidity}
        />
        <Typography
          variant="P_SM"
          fontWeight="REGULAR"
          color={colors.text.LABEL}
        >
          Validity period to allow revisits without additional fees.
        </Typography>
      </View>
      <Checkbox
        onPress={(checked) => changeHandler("isPolicyReviewed", checked)}
        label="Please review our policy regarding no-show charges, appointment cancellation, referral and refunds before proceeding."
        defaultChecked={feeData.isPolicyReviewed}
        labelType="secondary"
        accessibilityLabel="payments policy reviewed"
      />
    </View>
  );
}
