import { useState, useEffect, useCallback } from "react";
import { Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useVideoCall } from "../hooks/VideoCallProvider";
import { VideoCallScreen } from "./VideoCall";

export const CALL_VIEW_HEIGHT_PERCENTAGE = 33;
export const MAX_CALL_HEIGHT = Dimensions.get("window").height;
export const MIN_CALL_HEIGHT =
  MAX_CALL_HEIGHT * (CALL_VIEW_HEIGHT_PERCENTAGE / 100);
export const MIN_CALL_WIDTH = Dimensions.get("window").width;
export const ANIMATION_DURATION = 300;

export function CallStreamView() {
  const [isFullScreenView, setIsFullScreenView] = useState(false);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const { isOnCall } = useVideoCall();

  const callViewStyle = useAnimatedStyle(() => ({
    width: width.value,
    height: height.value,
  }));

  const toggleCallView = useCallback(() => {
    if (height.value === MIN_CALL_HEIGHT) {
      height.value = withTiming(MAX_CALL_HEIGHT, {
        duration: ANIMATION_DURATION,
      });
      width.value = withTiming(MIN_CALL_WIDTH, {
        duration: ANIMATION_DURATION,
      });
      setIsFullScreenView(true);
    } else {
      height.value = withTiming(MIN_CALL_HEIGHT, {
        duration: ANIMATION_DURATION,
      });
      width.value = withTiming(MIN_CALL_WIDTH, {
        duration: ANIMATION_DURATION,
      });
      setIsFullScreenView(false);
    }
  }, []);

  useEffect(() => {
    if (isOnCall) {
      height.value = withTiming(MIN_CALL_HEIGHT, {
        duration: ANIMATION_DURATION,
      });
      width.value = withTiming(MIN_CALL_WIDTH, {
        duration: ANIMATION_DURATION,
      });
    } else {
      height.value = withTiming(0, { duration: ANIMATION_DURATION });
      width.value = withTiming(0, { duration: ANIMATION_DURATION });
    }
  }, [isOnCall, width, height]);

  // Let the animation view cause the view to be hidden instead of
  // rendering/returning a null view instead
  return (
    <Animated.View style={callViewStyle}>
      <VideoCallScreen
        isFullScreenView={isFullScreenView}
        toggleCallView={toggleCallView}
      />
    </Animated.View>
  );
}
