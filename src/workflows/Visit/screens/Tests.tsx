import { StyleSheet, View } from "react-native";
import { spacing } from "design-constants";
import { Button, KeyboardAwareScrollView } from "shared/components";
import { pageStyle } from "shared/styles";

import { PathRadioTests, ExerciseNotes, DietNotes } from "../components";

import type { ConsultationTabsScreenProps } from "../types";

export function Tests({ navigation }: ConsultationTabsScreenProps<"Tests">) {
  return (
    <View style={pageStyle.container}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollView}
        keyboardShouldPersistTaps="handled"
      >
        <PathRadioTests />
        <ExerciseNotes />
        <DietNotes />
        <Button
          variant="filled"
          onPress={() => navigation.navigate("PrescriptionReview")}
          label="Review Prescription"
        />
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    paddingTop: spacing.LG,
    gap: spacing.MD,
  },
});
