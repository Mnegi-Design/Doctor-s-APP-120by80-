import { StyleSheet, View } from "react-native";
import React, { useState } from "react";
import DatePicker from "react-native-date-picker";
import { format, subYears } from "date-fns";
import * as ImagePicker from "expo-image-picker";

import {
  Typography,
  InputField,
  Avatar,
  setterGenerator,
  PressableInput,
  StyledPicker,
} from "shared/components";
import { staticLists } from "data";
import { colors, spacing } from "design-constants";
import { capitalize } from "shared/helper";

import { useProfileForm } from "../hooks/useProfileCreation";
import { formStyles } from "./genericStyles";
import { UploadCard } from "./UploadCard";

// TODO: Fix the city dropdown, update to ensure that only one
// dropdown is open at a time
// Sync up with api for city list
// create a component which provides the dropdown for gender
// create a component which provides the dropdown for city

/**
 * This component uses the formData context and should be rendered inside
 * the ProfileCreationFormProvider
 */
export function PersonalDetailForm({ name }: { name: string }) {
  const { formState, updateField, addDocuments } = useProfileForm();
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [profileImage, setProfileImage] = useState<string | undefined>(
    undefined
  );

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      selectionLimit: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
      // update the state in the form
      addDocuments("profileImage", result.assets);
    }
  };

  // TODO: Review if this is needed since the BottomSheetModal is based
  // on the modal component of react-native it is unlikely to be able to
  // open multiple modals at once
  const [sheetOpen, setSheetOpen] = useState({
    gender: false,
    date: false,
    idProof: false,
  });
  const setterFor = setterGenerator(sheetOpen, setSheetOpen);

  return (
    <View style={formStyles.container}>
      <View style={styles.imageContainer}>
        <Avatar
          source={profileImage}
          onPress={pickImage}
          size="XLG"
          shape="square"
        />

        <View style={{ flex: 1 }}>
          <Typography align="center" variant="P_MD" color={colors.text.PRIMARY}>
            Hello Dr. {`${name}!\n`} Let’s complete your profile which will be
            visible to patients.
          </Typography>
        </View>
      </View>
      <View style={formStyles.horizontalContainer}>
        <View style={{ flex: 1 }}>
          <PressableInput
            labelText="Date of birth"
            placeholder="Select DOB"
            onPress={() => setterFor("date")(true)}
            icon="calendar-today"
            value={date ? format(date, "dd/MMM/yyyy") : undefined}
          />
        </View>
        <View style={{ flex: 1 }}>
          <StyledPicker
            options={staticLists.genderOptions}
            keyExtractor={(option) => option.value}
            selected={formState.gender}
            onSelectionChange={(val) => updateField("gender", val)}
            formatRenderValue={(value) => capitalize(value)}
            prompt="Select Gender"
            labelText="Gender"
          />
        </View>
      </View>
      {/* TODO: Add support for google maps api to locate user */}
      <InputField
        id="address"
        labelText="Address"
        onChangeText={(text) => updateField("address", text)}
        value={formState.address}
        placeholder="Street address"
        variant="medium"
        rightIcon="map-marker-down"
        autoCapitalize="words"
        autoComplete="address-line1"
        numberOfLines={2}
      />
      <View style={formStyles.horizontalContainer}>
        <View style={{ flex: 1 }}>
          <InputField
            id="pincode"
            labelText="Pincode"
            onChangeText={(text) => updateField("pincode", text)}
            value={formState.pincode}
            placeholder="6 digit pincode"
            variant="medium"
            keyboardType="number-pad"
            autoComplete="postal-code"
            maxLength={6}
          />
        </View>
        {/* TODO: Make this live later on as a confirmation */}
        {/* <View style={{ flex: 1 }}> */}
        {/* <PressableInput
            labelText="City"
            placeholder="Select"
            onPress={() => setterFor("city")(true)}
            value={""}
            icon="expand-more"
          /> */}
        {/* </View> */}
      </View>
      <View style={formStyles.uploadingContainer}>
        <UploadCard
          usedFor="ids"
          fileName="PAN Card"
          heading="Upload PAN Card"
          subheading="Please upload your PAN Card"
          onSelection={(files) => {
            if (!Array.isArray(files) || files.length === 0) return;
            addDocuments("panCard", files);
          }}
          noCrop
        />
      </View>
      {/* TODO: Update the date picker to be a reusable component */}
      <DatePicker
        modal
        mode="date"
        open={sheetOpen.date}
        date={date || subYears(new Date(), 18)}
        maximumDate={subYears(new Date(), 18)}
        confirmText="Confirm"
        onConfirm={(date) => {
          setDate(date);
          updateField("dob", format(date, "yyyy-MM-dd"));
          setterFor("date")(false);
        }}
        onCancel={() => {
          setterFor("date")(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.MD,
    flexDirection: "row",
  },
});
