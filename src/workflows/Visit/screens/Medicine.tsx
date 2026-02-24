import { StyleSheet, View } from "react-native";

import { spacing } from "design-constants";
import { KeyboardAwareScrollView } from "shared/components";
import { pageStyle } from "shared/styles";

import { Medicines } from "../components/medicines";
import { Allergies } from "../components/allergies/Allergies";

export function Medicine() {
  return (
    <View style={pageStyle.container}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollView}
        keyboardShouldPersistTaps="handled"
      >
        <Allergies />
        <Medicines />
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
