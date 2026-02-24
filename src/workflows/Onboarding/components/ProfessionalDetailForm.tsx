import { useState } from "react";
import { View, StyleSheet, FlatList, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { InputField, PressableInput, Typography } from "shared/components";
import { colors, spacing } from "design-constants";
import { consultationLanguages } from "data/static_lists";

import { BottomSheetModal } from "workflows/Visit/components/ui";

import { useProfileForm } from "../hooks/useProfileCreation";

function LanguagesSearch({
  onLanguagesSelect,
  selectedLanguages,
}: {
  onLanguagesSelect: (languages: string[]) => void;
  selectedLanguages: string[];
}) {
  const [searchString, setSearchString] = useState("");
  const [open, setOpen] = useState(false);

  const filteredLanguages = consultationLanguages.filter((lang) =>
    lang.label.toLowerCase().includes(searchString.toLowerCase())
  );

  const handleSelect = (value: string) => {
    const newSelection = selectedLanguages.includes(value)
      ? selectedLanguages.filter((l) => l !== value)
      : [...selectedLanguages, value];
    onLanguagesSelect(newSelection);
  };

  const displayValue = selectedLanguages.length
    ? `${selectedLanguages.length} selected`
    : "";

  return (
    <>
      <PressableInput
        placeholder="Select all languages"
        onPress={() => setOpen(true)}
        value={displayValue}
        icon="arrow-drop-down"
        labelText="Consultation languages"
      />
      <BottomSheetModal
        open={open}
        onClose={() => setOpen(false)}
        heading="Select Languages"
        maxHeight="66%"
      >
        <View style={styles.searchContainer}>
          <InputField
            id="languages-search"
            variant="medium"
            placeholder="Search languages"
            onChangeText={setSearchString}
            value={searchString}
          />
          <FlatList
            data={filteredLanguages}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleSelect(item.value)}
                style={({ pressed }) => [
                  styles.languageItem,
                  pressed && { opacity: 0.7 },
                  selectedLanguages.includes(item.value) && styles.selectedItem,
                ]}
              >
                <View style={styles.languageRow}>
                  <Typography variant="P_MD" color={colors.text.PRIMARY}>
                    {item.label}
                  </Typography>
                  {selectedLanguages.includes(item.value) && (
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
            keyExtractor={(item) => item.value}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Typography variant="P_MD" color={colors.text.PLACEHOLDER}>
                  No languages found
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

export function ProfessionalDetailForm() {
  const { formState, updateField } = useProfileForm();

  return (
    <View style={styles.container}>
      <InputField
        id="specialization"
        labelText="Specialization"
        onChangeText={(text) => updateField("specialization", text)}
        value={formState.specialization}
        placeholder="Enter specialization details"
        variant="medium"
        autoCorrect={true}
        autoCapitalize="words"
      />
      <InputField
        id="hospitalAffiliation"
        labelText="Hospital affiliation"
        onChangeText={(text) => updateField("hospitalAffiliation", text)}
        value={formState.hospitalAffiliation}
        placeholder="Name of hospital if affiliated"
        variant="medium"
        autoCorrect={false}
        autoCapitalize="words"
      />
      <InputField
        id="experienceYears"
        labelText="Experience years"
        onChangeText={(text) => updateField("experienceYears", text)}
        value={formState.experienceYears}
        placeholder="Years of experience in practice"
        variant="medium"
        keyboardType="numbers-and-punctuation"
      />
      <LanguagesSearch
        selectedLanguages={formState.consultationLanguages}
        onLanguagesSelect={(val) => updateField("consultationLanguages", val)}
      />
      <InputField
        id="noteworthyExperiences"
        labelText="Noteworthy experiences"
        onChangeText={(text) => updateField("noteworthyExperiences", text)}
        value={formState.noteworthyExperiences}
        placeholder="Enter noteworthy experiences"
        variant="medium"
        multiline
        autoCorrect={true}
        autoCapitalize="sentences"
        additionalStyles={{ height: 128 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.MD,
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
  languageItem: {
    padding: spacing.XSM,
    borderBottomWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  selectedItem: {
    backgroundColor: colors.bg.BRAND_LIGHTEST,
  },
  languageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  emptyContainer: {
    alignItems: "center",
    padding: spacing.MD,
    gap: spacing.SM,
  },
});
