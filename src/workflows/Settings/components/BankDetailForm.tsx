import { InputField, Typography, Checkbox } from "shared/components";
import type { BankDetail, BankDetailChangeHandler } from "../hooks";

export const BankDetailForm = ({
  changeHandler,
  defaultData,
}: {
  changeHandler: BankDetailChangeHandler;
  defaultData?: BankDetail;
}) => {
  return (
    <>
      <InputField
        id="accountHolder"
        labelText="Account holder name"
        onChangeText={(value) => changeHandler("accountHolderName", value)}
        placeholder="Enter name of account holder"
        variant="medium"
        defaultValue={defaultData?.accountHolderName}
      />
      <InputField
        id="accountNumber"
        labelText="Bank account number"
        onChangeText={(value) => changeHandler("accountNumber", value)}
        placeholder="Account Number #"
        variant="medium"
        defaultValue={defaultData?.accountNumber}
      />
      <InputField
        id="ifscCode"
        labelText="IFSC Code"
        onChangeText={(value) => changeHandler("ifscCode", value)}
        placeholder="IFSC (11 characters)"
        maxLength={11}
        variant="medium"
        defaultValue={defaultData?.ifscCode}
      />
      <Typography variant="P_SM" fontWeight="REGULAR">
        Remittances will done everyday at 8pm for all fee amount collected up
        until 5pm of the day.
      </Typography>
      {/* TODO: The checkbox should be disabled until other changes have been made in the form */}
      <Checkbox
        onPress={(value) => changeHandler("policyReviewed", value)}
        label="By clicking here you consent that the bank account details provided here are correct and belong to you"
        labelType="secondary"
      />
    </>
  );
};
