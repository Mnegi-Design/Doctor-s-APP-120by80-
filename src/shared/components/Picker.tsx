import { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Pressable,
  useWindowDimensions,
  type ViewStyle,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";

import { Typography } from "./Typography";
import { PressableInput } from "./PressableInput";
import { CenteredModal } from "workflows/Visit/components/ui";

interface StyledPickerItemProps<T> {
  label: string;
  value: T;
}

interface StyledPickerProps<T> {
  /** Note the library constraints T to
   * be number | string | object in version: 2.11.0 */
  options: StyledPickerItemProps<T>[];
  /**
   * This is primarily kept here to provide more freedom with the
   * typing support for the options prop. If it is a simple implementation
   * you can use `keyExtractor={(option) => option?.value?.toString() || ""}`
   */
  keyExtractor: (option: StyledPickerItemProps<T>) => string;

  /**
   * The value of the selected option, this is used to set the initial
   * value of the picker.
   */
  selected: T;

  /**
   * Callback function to handle the selection of an option, this is
   * used to update the selected value and the value of the input field.
   */
  onSelectionChange: (val: T) => void;

  /**
   * Optional prompt text to display above the picker, this gives more
   * context. It is used as the heading of the modal.
   */
  prompt?: string;
  /**
   * Optional label text to display above the picker, useful when
   * being used as a field in a form
   */
  labelText?: string;
  /**
   * Optional placeholder text to display when the picker is empty, i.e.
   * when the selected value is not set. This defaults to "Select"
   */
  placeholder?: string;
  /**
   * Optional function to format the value of the selected option,
   * this is used to display the value in the input field.
   */
  formatRenderValue?: (value: T) => string;

  /**
   * Optional boolean to open the picker, this is used to open the picker
   * from the parent component directly.
   */
  open?: boolean;

  /**
   * Optional boolean to enable the picker, this is primarily used to
   * disable the picker, only when this value is set to false it will
   * disable the picker.
   */
  enabled?: boolean;

  /**
   * Optional footer component to display at the bottom of the selection list.
   */
  footer?: React.ReactNode;

  /**
   * Optional style to apply to the container
   */
  style?: ViewStyle;
}

/**
 * A unified picker component that provides a consistent experience across
 * iOS and Android platforms using a centered modal selection interface.
 */
export function StyledPicker<T>({
  options,
  keyExtractor,
  formatRenderValue,
  placeholder = "Select",
  ...props
}: StyledPickerProps<T>) {
  const {
    selected,
    onSelectionChange,
    prompt,
    labelText,
    footer,
    style,
    enabled,
  } = props;
  const [showModal, setShowModal] = useState(false);
  const { height } = useWindowDimensions();

  const handleSelection = (val: T) => {
    onSelectionChange(val);
    setShowModal(false);
  };

  // Determine the display value for the input
  const getDisplayValue = () => {
    if (!selected) return "";

    if (formatRenderValue) {
      return formatRenderValue(selected);
    }

    // Find the option and return its label
    const selectedOption = options.find((opt) => opt.value === selected);
    if (selectedOption) {
      return selectedOption.label;
    }
    // should not have happened
    return String(selected);
  };

  // Handle external open prop
  useEffect(() => {
    if (props.open && enabled !== false) {
      setShowModal(true);
    }
  }, [props.open, enabled]);

  return (
    <>
      <PressableInput
        labelText={labelText}
        placeholder={placeholder}
        onPress={() => {
          if (enabled === false) return;
          setShowModal(true);
        }}
        value={getDisplayValue()}
        icon={enabled === false ? undefined : "expand-more"}
        style={style}
        noWrap
      />
      <CenteredModal
        open={showModal}
        onClose={() => setShowModal(false)}
        heading={prompt || "Select"}
        dismissOnBackdrop
      >
        <View
          style={{
            minHeight: height * 0.4,
            display: "flex",
          }}
        >
          <View
            style={{
              flex: footer ? 4 : 1,
            }}
          >
            <ScrollView showsVerticalScrollIndicator={true}>
              {options.map((option) => {
                const isSelected = selected === option.value;
                return (
                  <Pressable
                    key={keyExtractor(option)}
                    onPress={() => handleSelection(option.value)}
                    style={({ pressed }) => [
                      {
                        paddingHorizontal: spacing.MD,
                        paddingVertical: spacing.SM,
                        minHeight: 44,
                        justifyContent: "center",
                        flexDirection: "row",
                        alignItems: "center",
                      },
                      isSelected && {
                        backgroundColor: colors.bg.BRAND_LIGHTEST,
                      },
                      pressed && { backgroundColor: colors.bg.SECONDARY },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Typography
                      variant="P_MD"
                      fontWeight={isSelected ? "SEMIBOLD" : "REGULAR"}
                      color={
                        isSelected ? colors.text.BRAND : colors.text.PRIMARY
                      }
                      style={{ flex: 1 }}
                    >
                      {option.label}
                    </Typography>
                    {isSelected && (
                      <MaterialIcons
                        name="check"
                        size={24}
                        color={colors.text.BRAND}
                        accessibilityLabel="Selected"
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {footer && (
            <View
              style={{
                flex: 1,
                borderTopWidth: 1,
                borderTopColor: colors.border.DEFAULT,
                paddingTop: spacing.SM,
                marginTop: spacing.SM,
              }}
            >
              {footer}
            </View>
          )}
        </View>
      </CenteredModal>
    </>
  );
}
