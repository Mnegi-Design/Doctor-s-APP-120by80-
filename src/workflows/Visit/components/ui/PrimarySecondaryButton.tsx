import { StyleSheet, View } from "react-native";

import { spacing } from "design-constants";
import { Button } from "shared/components";
import type { ComponentProps } from "react";

type ButtonVariants = ComponentProps<typeof Button>["variant"];
type ButtonSizes = ComponentProps<typeof Button>["size"];
interface PrimarySecondaryButtonProps {
  primary: {
    variant?: ButtonVariants;
  } & Omit<ComponentProps<typeof Button>, "variant" | "size">;
  secondary: {
    variant?: ButtonVariants;
  } & Omit<ComponentProps<typeof Button>, "variant" | "size">;
  size?: ButtonSizes;
}

/**
 * A component that renders two buttons side by side in a horizontal layout.
 * Typically used for form actions with a secondary (cancel) button on the left
 * and a primary (save/submit) button on the right.
 *
 * The secondary button defaults to "outline" variant and the primary button
 * defaults to "filled" variant. Both buttons share the same size prop and
 * are rendered with equal flex to maintain consistent widths.
 *
 * @example
 * ```tsx
 * // Basic usage with save/cancel actions
 * <PrimarySecondaryButton
 *   primary={{
 *     label: "Save",
 *     onPress: handleSave,
 *   }}
 *   secondary={{
 *     label: "Cancel",
 *     onPress: handleCancel,
 *   }}
 * />
 *
 * // With conditional label and disabled state
 * <PrimarySecondaryButton
 *   primary={{
 *     label: noteExists ? "Update note" : "Save note",
 *     onPress: () => saveNote(value),
 *     disabled: !value.trim(),
 *   }}
 *   secondary={{
 *     label: "Cancel",
 *     onPress: closeForm,
 *   }}
 * />
 *
 * // With custom variants
 * <PrimarySecondaryButton
 *   primary={{
 *     label: "Confirm",
 *     onPress: handleConfirm,
 *     variant: "destructive",
 *   }}
 *   secondary={{
 *     label: "Back",
 *     onPress: goBack,
 *     variant: "ghost",
 *   }}
 *   size="medium"
 * />
 * ```
 */
export function PrimarySecondaryButton({
  primary,
  secondary,
  size = "small",
}: PrimarySecondaryButtonProps) {
  let {
    variant: pVariant,
    label: pLabel,
    onPress: pOnPress,
    ...pRest
  } = primary;
  let {
    variant: sVariant,
    label: sLabel,
    onPress: sOnPress,
    ...sRest
  } = secondary;
  if (!pVariant) {
    pVariant = "filled";
  }
  if (!sVariant) {
    sVariant = "outline";
  }

  return (
    <View style={styles.row}>
      <View style={styles.buttonContainer}>
        <Button
          label={sLabel}
          onPress={sOnPress}
          variant={sVariant}
          size={size}
          {...sRest}
        />
      </View>
      <View style={styles.buttonContainer}>
        <Button
          label={pLabel}
          onPress={pOnPress}
          variant={pVariant}
          size={size}
          {...pRest}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: spacing.MD,
  },
  buttonContainer: {
    flex: 1,
  },
});
