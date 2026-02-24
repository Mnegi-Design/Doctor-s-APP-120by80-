import { ScrollView, ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing } from "design-constants";
import { BankDetailForm } from "../components";
import { pageStyle } from "shared/styles";
import { Typography, Button } from "shared/components";
import { SettingsScreenProps } from "..";
import { useBankDetails } from "../hooks";

export function BankDetail({ navigation }: SettingsScreenProps<"BankDetails">) {
  const { bankDetails, submitBankDetails, changeHandler } = useBankDetails();

  return (
    <SafeAreaView style={pageStyle.container}>
      {bankDetails.loading ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <ActivityIndicator size="large" color={colors.text.BRAND} />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={{
              gap: spacing.XLG,
              paddingTop: spacing.MD,
            }}
          >
            <Typography variant="P_MD" fontWeight="REGULAR">
              Add your bank account details for your fee payments to be remitted
              to your account.
            </Typography>
            <BankDetailForm
              changeHandler={changeHandler}
              defaultData={bankDetails.data}
            />
            <Button
              variant="filled"
              onPress={submitBankDetails}
              label="Save account details"
              disabled={!bankDetails.canSubmit || bankDetails.isSubmitting}
            />
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

// : `Add your bank account details for your fee payments to be remitted to your account.`}
// ? `You bank account is successfully verified! You can edit your bank account details once your account is activated!`

// There seems to be some issue while verifying your bank details,
// please make sure your details are correct and try again after some
// time
