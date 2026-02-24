import { ActivityIndicator, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { spacing } from "design-constants";
import { Typography, Button } from "shared/components";
import { pageStyle } from "shared/styles";

import { FeeDetailForm, TextLineButton } from "../components";
import { SettingsScreenProps } from "..";
import { useFeeDetailsForm } from "../hooks";

export const FeeDetail = ({
  navigation,
}: SettingsScreenProps<"FeeDetails">) => {
  const { feeDetails, changeHandler, submitFeeDetails } = useFeeDetailsForm();

  return (
    <SafeAreaView style={pageStyle.container}>
      {feeDetails.loading ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: spacing.MD,
              gap: spacing.XLG,
            }}
          >
            <Typography variant="P_MD" fontWeight="REGULAR">
              Indicate the fee that you wish to charge for a consultation, the
              prescription validity and review our refunds policy.
            </Typography>
            <FeeDetailForm
              changeHandler={changeHandler}
              feeData={feeDetails.data}
            />
            <TextLineButton
              pressHandler={() => navigation.navigate("TermAndCondition")}
              underlinedText="Terms & Conditions for payments"
            />
          </ScrollView>

          <View style={{ paddingTop: spacing.XSM }}>
            <Button
              variant="filled"
              onPress={async () => {
                await submitFeeDetails();
                // TODO: add the redirection here or the confirmation alert
                // navigation.navigate("FeeDetailConfirmation");
              }}
              size="medium"
              disabled={!feeDetails.canSubmit || feeDetails.isSubmitting}
              label="Save fee details"
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
};
