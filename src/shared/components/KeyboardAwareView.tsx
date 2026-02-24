import { useKeyboardHandler } from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

import { spacing } from "design-constants";
import { ViewStyle } from "react-native";

export {
  KeyboardAwareScrollView,
  KeyboardToolbar,
  KeyboardController,
} from "react-native-keyboard-controller";

function useKeyboardMovement() {
  const height = useSharedValue(0);
  useKeyboardHandler({
    onInteractive: (e) => {
      "worklet";
      height.value = e.height;
    },
  });

  return { height };
}
/**
 * This component returns a view that will be animated when the keyboard is
 * shown or hidden. It is used to add padding to the bottom of the screen when
 * the keyboard is shown and to remove the padding when the keyboard is hidden.
 *
 * NOTE: This component should be used inside a KeyboardAwareScrollView
 */
export function KeyboardAnimatedView({ style }: { style?: ViewStyle }) {
  const { height } = useKeyboardMovement();

  const keyboardingPaddingStyle = useAnimatedStyle(
    () => ({
      height: Math.abs(height.value) > 0 ? Math.abs(height.value) : 0,
      marginBottom: Math.abs(height.value) > 0 ? 0 : spacing.MD,
    }),
    []
  );

  return <Animated.View style={[keyboardingPaddingStyle, style]} />;
}
