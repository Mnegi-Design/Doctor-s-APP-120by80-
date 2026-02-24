import { Modal, Pressable, View, type DimensionValue } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors } from "design-constants";
import { modalStyles } from "shared/styles";
import { Typography } from "shared/components";

type AnchorPosition = "bottom" | "top" | "center" | "left" | "right";

type AnchoredModalProps = {
  anchor?: AnchorPosition;
  open: boolean;
  onClose: () => void;
  heading?: string;
  maxHeight?: DimensionValue;
  maxWidth?: DimensionValue;
  hideCloseButton?: boolean;
  children: React.ReactNode;
  noOverlay?: boolean;
  dismissOnBackdrop?: boolean;
};

type BottomSheetModalProps = Omit<AnchoredModalProps, "anchor">;

/**
 * Get container styles based on anchor position
 */
function getContainerStyles(
  anchor: AnchorPosition,
  maxHeight?: DimensionValue,
  maxWidth?: DimensionValue
) {
  switch (anchor) {
    case "bottom":
      return [
        modalStyles.bottomSheetCardContainer,
        maxHeight ? { maxHeight } : {},
      ];

    case "top":
      return [
        modalStyles.topSheetCardContainer,
        maxHeight ? { maxHeight } : {},
      ];

    case "center":
      return [
        modalStyles.centeredCardContainer,
        maxHeight ? { maxHeight } : {},
        maxWidth ? { maxWidth } : {},
      ];

    case "left":
      return [modalStyles.leftSheetCardContainer, maxWidth ? { maxWidth } : {}];

    case "right":
      return [
        modalStyles.rightSheetCardContainer,
        maxWidth ? { maxWidth } : {},
      ];
  }
}

/**
 * Get animation type based on anchor position
 */
function getAnimationType(anchor: AnchorPosition) {
  return anchor === "center" ? "fade" : "slide";
}

/**
 * Generic anchored modal component that can be positioned anywhere
 */
function AnchoredModal({
  anchor = "bottom",
  open,
  onClose,
  heading,
  maxHeight,
  maxWidth,
  children,
  hideCloseButton = false,
  noOverlay = false,
  dismissOnBackdrop = false,
}: AnchoredModalProps) {
  const containerStyles = getContainerStyles(anchor, maxHeight, maxWidth);
  const animationType = getAnimationType(anchor);

  return (
    <Modal
      visible={open}
      onRequestClose={onClose}
      transparent={true}
      animationType={animationType}
    >
      {!noOverlay && (
        <Pressable
          style={modalStyles.backdrop}
          collapsable={false}
          onPress={dismissOnBackdrop ? onClose : undefined}
          accessibilityLabel={dismissOnBackdrop ? "Dismiss modal" : undefined}
        />
      )}
      <View style={containerStyles}>
        <View style={modalStyles.closeButtonRow}>
          {heading && (
            <View
              style={[
                modalStyles.headingContainer,
                !hideCloseButton && {
                  // to have a slight offset to make it appear centred
                  marginLeft: modalStyles.closeButton.minWidth / 4,
                },
              ]}
            >
              <Typography variant="H_SM" color={colors.text.LABEL}>
                {heading}
              </Typography>
            </View>
          )}
          {!hideCloseButton && (
            <Pressable
              style={modalStyles.closeButton}
              onPress={onClose}
              accessibilityLabel="Close modal"
              accessibilityRole="button"
            >
              <MaterialIcons name="close" size={32} color={colors.text.ICON} />
            </Pressable>
          )}
        </View>
        {children}
      </View>
    </Modal>
  );
}

/**
 * A bottom sheet style modal component based on the Modal component of
 * react-native. This is essentially a styled version of the Modal component
 * with a close button and a heading for easier reusability.
 *
 * @example
 *
 * ```tsx
 *  <BottomSheetModal
 *   open={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   heading="Modal Title"
 * >
 *   <Text>Modal content here</Text>
 * </BottomSheetModal>
 * ```
 */
export function BottomSheetModal(props: BottomSheetModalProps) {
  return <AnchoredModal anchor="bottom" {...props} />;
}

/**
 * A centered modal component that appears in the middle of the screen
 */
export function CenteredModal(props: BottomSheetModalProps) {
  return <AnchoredModal anchor="center" {...props} />;
}

/**
 * A top sheet modal component that slides down from the top
 */
export function TopSheetModal(props: BottomSheetModalProps) {
  return <AnchoredModal anchor="top" {...props} />;
}

/**
 * A side sheet modal component that slides in from the left
 */
export function LeftSheetModal(props: BottomSheetModalProps) {
  return <AnchoredModal anchor="left" {...props} />;
}

/**
 * A side sheet modal component that slides in from the right
 */
export function RightSheetModal(props: BottomSheetModalProps) {
  return <AnchoredModal anchor="right" {...props} />;
}
