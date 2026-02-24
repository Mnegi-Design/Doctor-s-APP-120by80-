import { useCallback, useEffect, useState } from "react";
import { View, StyleSheet, FlatList, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import {
  Button,
  InputField,
  PressableInput,
  Typography,
} from "shared/components";

import { UploadCard } from "./UploadCard";
import { useProfileForm } from "../hooks/useProfileCreation";
import { BottomSheetModal } from "workflows/Visit/components/ui";

import { dummyStateList } from "data";
import { useAuth } from "shared/hooks";

/**
 * This component relies on the useProfileForm hook, so ensure this is rendered
 * within the ProfileCreationFormProvider.
 */
export function EducationDetailForm() {
  const { formState, updateField, addDocuments } = useProfileForm();

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.column}>
          <InputField
            id="registration-number"
            variant="medium"
            labelText="Registration no."
            placeholder="Enter number"
            onChangeText={(val) => updateField("registrationNumber", val)}
            value={formState.registrationNumber}
            keyboardType="numbers-and-punctuation"
          />
        </View>
        <View style={styles.column}>
          <InputField
            id="registration-year"
            variant="medium"
            labelText="Registration year"
            placeholder="Enter year"
            onChangeText={(val) => updateField("registrationYear", val)}
            value={formState.registrationYear}
            keyboardType="number-pad"
            maxLength={4}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.column}>
          <StateSearch
            selectedState={formState.registrationState}
            onStateSelect={(val) => updateField("registrationState", val)}
          />
        </View>
      </View>
      <EducationalQualificationsSearch
        selectedQualifications={formState.educationalQualifications}
        onQualificationsSelect={(val) =>
          updateField("educationalQualifications", val)
        }
      />
      <View style={styles.uploadingContainer}>
        {formState.educationalQualifications.map((qualification) => (
          <UploadCard
            key={qualification}
            usedFor="certificate"
            fileName={qualification}
            heading={`Upload ${qualification}`}
            subheading={`Please upload your certificate of completion/registration`}
            onSelection={(files) =>
              addDocuments("qualificationCertificates", {
                [`${qualification}`]: files,
              })
            }
            noCrop
          />
        ))}
      </View>
    </View>
  );
}

function StateSearch({
  onStateSelect,
  selectedState,
}: {
  onStateSelect: (state: string) => void;
  selectedState: string;
}) {
  const [searchString, setSearchString] = useState("");
  const [open, setOpen] = useState(false);

  const filteredStates = dummyStateList.filter((state) =>
    state.label.toLowerCase().includes(searchString.toLowerCase())
  );

  return (
    <>
      <PressableInput
        placeholder="Select state"
        onPress={() => setOpen(true)}
        value={selectedState}
        icon="arrow-drop-down"
        labelText="Registration state"
      />
      <BottomSheetModal
        open={open}
        onClose={() => setOpen(false)}
        heading="Select State"
        maxHeight="66%"
      >
        <View style={styles.searchContainer}>
          <InputField
            id="state-search"
            variant="medium"
            placeholder="Search state"
            onChangeText={setSearchString}
            value={searchString}
          />
          <FlatList
            data={filteredStates}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onStateSelect(item.value);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.stateItem,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Typography variant="P_MD" color={colors.text.PRIMARY}>
                  {item.label}
                </Typography>
              </Pressable>
            )}
            contentContainerStyle={styles.flatListContainer}
            keyExtractor={(item) => item.value}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Typography variant="P_MD" color={colors.text.PLACEHOLDER}>
                  No states found
                </Typography>
              </View>
            )}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      </BottomSheetModal>
    </>
  );
}

type RenderOption = { label: string; value: string };

function EducationalQualificationsSearch({
  onQualificationsSelect,
  selectedQualifications,
}: {
  onQualificationsSelect: (qualifications: string[]) => void;
  selectedQualifications: string[];
}) {
  const { api } = useAuth();
  const [searchString, setSearchString] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [qualifications, setQualifications] = useState<RenderOption[]>([]);
  const [error, setError] = useState<string | null>(null);

  const updateQualifications = useCallback(() => {
    setLoading(true);
    setError(null);
    api
      .getQualifications()
      .then((res) => {
        setQualifications(res.data);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [api]);

  useEffect(() => {
    updateQualifications();
  }, [updateQualifications]);

  const filteredQualifications = qualifications.filter((qual) =>
    qual.label
      .toLowerCase()
      .replaceAll(".", "")
      .replaceAll("-", "")
      .replaceAll(" ", "")
      .includes(
        searchString
          .toLowerCase()
          .replaceAll(".", "")
          .replaceAll("-", "")
          .replaceAll(" ", "")
      )
  );

  const handleSelect = (item: { label: string; value: string }) => {
    const newSelection = selectedQualifications.includes(item.label)
      ? selectedQualifications.filter((q) => q !== item.label)
      : [...selectedQualifications, item.label];
    onQualificationsSelect(newSelection);
  };

  const displayValue = selectedQualifications.length
    ? `${selectedQualifications.length} selected`
    : "";

  return (
    <>
      <PressableInput
        placeholder="Select all medical qualifications"
        onPress={() => setOpen(true)}
        value={displayValue}
        icon="arrow-drop-down"
        labelText="Educational qualifications"
      />
      <BottomSheetModal
        open={open}
        onClose={() => setOpen(false)}
        heading="Select Qualifications"
        maxHeight="66%"
      >
        <View style={styles.searchContainer}>
          <InputField
            id="qualifications-search"
            variant="medium"
            placeholder="Search qualifications"
            onChangeText={setSearchString}
            value={searchString}
          />
          <FlatList
            data={filteredQualifications}
            onRefresh={updateQualifications}
            refreshing={loading}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleSelect(item)}
                style={({ pressed }) => [
                  styles.qualificationItem,
                  pressed && { opacity: 0.7 },
                  selectedQualifications.includes(item.label) &&
                    styles.selectedItem,
                ]}
              >
                <View style={styles.qualificationRow}>
                  <Typography variant="P_MD" color={colors.text.PRIMARY}>
                    {item.label}
                  </Typography>
                  {selectedQualifications.includes(item.label) && (
                    <MaterialIcons
                      name="check"
                      size={24}
                      color={colors.text.BRAND}
                    />
                  )}
                </View>
              </Pressable>
            )}
            contentContainerStyle={styles.flatListContainer}
            keyExtractor={(item) => item.label}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Typography variant="P_MD" color={colors.text.PLACEHOLDER}>
                  No qualifications found
                </Typography>
                <Button
                  variant="text"
                  onPress={() =>
                    handleSelect({ label: searchString, value: searchString })
                  }
                >
                  Add '{searchString}'
                </Button>
              </View>
            )}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      </BottomSheetModal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.MD,
  },
  row: {
    flexDirection: "row",
    gap: spacing.MD,
  },
  column: {
    flex: 1,
  },
  searchContainer: {
    flex: 1,
    padding: spacing.MD,
    gap: spacing.MD,
  },
  flatListContainer: {
    gap: spacing.XSM,
    paddingBottom: spacing.XHG,
  },
  stateItem: {
    padding: spacing.XSM,
    borderBottomWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  qualificationItem: {
    padding: spacing.XSM,
    borderBottomWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  selectedItem: {
    backgroundColor: colors.bg.BRAND_LIGHTEST,
  },
  qualificationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.MD,
    gap: spacing.SM,
  },
  uploadingContainer: {
    gap: spacing.MD,
  },
});
