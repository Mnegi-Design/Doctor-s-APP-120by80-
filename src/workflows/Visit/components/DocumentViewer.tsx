import { useEffect, useState, useRef } from "react";
import {
  Pressable,
  StyleSheet,
  View,
  Modal,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Image, type ImageLoadEventData } from "expo-image";
import { MaterialIcons } from "@expo/vector-icons";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  useDerivedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { borderRadius, colors, spacing } from "design-constants";
import { modalStyles } from "shared/styles";
import { DefaultLoader, Toast, Typography } from "shared/components";
import { scheduleOnRN } from "react-native-worklets";

type DocumentViewerProps = {
  visible: boolean;
  onClose: () => void;
  contentType: "image" | "pdf";
  source: string;
  enableInteractiveImage?: boolean;
};

type InteractiveImageViewerProps = {
  source: string;
  onClose: () => void;
  onError?: (error: any) => void;
  visible: boolean;
  maxZoom?: number;
};

type Point = { x: number; y: number };
type Size = { width: number; height: number };
type WindowBounds = {
  leftEdge: number;
  rightEdge: number;
  topEdge: number;
  bottomEdge: number;
};

/**
 * Given 2 center points in the same scale, this method simply computes the
 * travel/distance between the 2 points in x, y coordinate system
 */
const delta = (newCenter: Point, oldCenter: Point) => {
  "worklet";
  return { x: newCenter.x - oldCenter.x, y: newCenter.y - oldCenter.y };
};

/**
 * Converts point or delta from scaled space to origin space.
 * Formula: point / scale
 */
const toOriginSpace = (point: Point, pointScale: number) => {
  "worklet";
  return { x: point.x / pointScale, y: point.y / pointScale };
};

/**
 * This helper method provides the size of the image accounting for
 * the resizeMode of "contain" for the image style.
 * This takes the Aspect Ratio (AR) of the image and AR of the device
 * and compares them to compute the limiting boundary.
 * TODO: This presently assumes the device to be in portrait and hence
 * only checks for AR (w/h) of the device aginst that of the image
 */
const workingImageSize = (deviceDims: Size, imageSize: Partial<Size>): Size => {
  "worklet";
  if (!imageSize.height || !imageSize.width) return { ...deviceDims };

  const deviceAspect = deviceDims.width / deviceDims.height;
  const imageAspect = imageSize.width / imageSize.height;
  // assuming image is width constrained by default
  let dims = {
    width: deviceDims.width,
    height: deviceDims.width / imageAspect,
  };
  // image is height constrained
  if (imageAspect < deviceAspect) {
    dims = {
      height: deviceDims.height,
      width: deviceDims.height * imageAspect,
    };
  }
  return dims;
};

/**
 * These are the bounds within which the image can be viewed
 * again these are leveraging the idea that in origin space
 * the image has to be contained
 */
const edgeBoundsO = (
  deviceDims: Size,
  imageSize: Partial<Size>,
  buffer = 0.07
) => {
  "worklet";
  const { width, height } = workingImageSize(deviceDims, imageSize);
  const bufferX = (buffer * deviceDims.width) / 2;
  const bufferY = (buffer * deviceDims.height) / 2;

  // Calculate where the image is positioned (centered on device with contentFit="contain")
  const xOffset = (deviceDims.width - width) / 2;
  const yOffset = (deviceDims.height - height) / 2;

  return {
    minX: xOffset - bufferX,
    maxX: xOffset + width + bufferX,
    minY: yOffset - bufferY,
    maxY: yOffset + height + bufferY,
  };
};

/**
 * Given a center point in origin space this method computes the viewing
 * window bounds in origin space when viewing at the `viewingScale`
 */
const viewingWindowInOriginSpace = (
  centerOriginSpace: Point,
  viewingScale: number,
  deviceDims: Size
): WindowBounds => {
  "worklet";
  return {
    leftEdge: centerOriginSpace.x - deviceDims.width / viewingScale / 2,
    rightEdge: centerOriginSpace.x + deviceDims.width / viewingScale / 2,
    topEdge: centerOriginSpace.y - deviceDims.height / viewingScale / 2,
    bottomEdge: centerOriginSpace.y + deviceDims.height / viewingScale / 2,
  };
};

/**
 * Returns clamping translation needed to keep view within bounds.
 * If no clamping needed, returns {x: 0, y: 0}.
 */
const translateToViewable = (
  centerInOriginSpace: Point,
  deviceDims: Size,
  imageDims: Size,
  viewingScale: number
): Point => {
  "worklet";
  let xTranslation = 0;
  let yTranslation = 0;
  const originBounds = edgeBoundsO(deviceDims, imageDims);
  const windowInOrigin = viewingWindowInOriginSpace(
    centerInOriginSpace,
    viewingScale,
    deviceDims
  );

  // Calculate viewing window and bounds dimensions
  const windowWidth = windowInOrigin.rightEdge - windowInOrigin.leftEdge;
  const windowHeight = windowInOrigin.bottomEdge - windowInOrigin.topEdge;
  const boundsWidth = originBounds.maxX - originBounds.minX;
  const boundsHeight = originBounds.maxY - originBounds.minY;

  // Handle X-axis clamping
  if (windowWidth > boundsWidth) {
    // Viewing window is wider than bounds - center it
    const boundsCenter = (originBounds.minX + originBounds.maxX) / 2;
    xTranslation = boundsCenter - centerInOriginSpace.x;
  } else {
    if (windowInOrigin.leftEdge < originBounds.minX) {
      // viewing window is too far left, shift center right (positive x)
      xTranslation = originBounds.minX - windowInOrigin.leftEdge;
    } else if (windowInOrigin.rightEdge > originBounds.maxX) {
      // viewing window is too far right, shift center left (negative x)
      xTranslation = originBounds.maxX - windowInOrigin.rightEdge;
    }
  }

  // Handle Y-axis clamping
  if (windowHeight > boundsHeight) {
    // Viewing window is taller than bounds - center it
    const boundsCenter = (originBounds.minY + originBounds.maxY) / 2;
    yTranslation = boundsCenter - centerInOriginSpace.y;
  } else {
    if (windowInOrigin.topEdge < originBounds.minY) {
      // viewing window is too far up, shift center down (positive y in RN)
      yTranslation = originBounds.minY - windowInOrigin.topEdge;
    } else if (windowInOrigin.bottomEdge > originBounds.maxY) {
      // viewing window is too far down, shift center up (negative y in RN)
      yTranslation = originBounds.maxY - windowInOrigin.bottomEdge;
    }
  }

  return { x: xTranslation, y: yTranslation };
};

const AnimatedImage = Animated.createAnimatedComponent(Image);

/**
 * Interactive image viewer with pinch-to-zoom and pan gestures.
 *
 * Coordinate System:
 * - Origin Space: Image scaled to fit device (scale = 1)
 * - All transformations computed in origin space, then scaled for rendering
 * - `Co`: Center point we're viewing (in origin space)
 * - `offset`: Derived translation to position Co at device center
 */
function InteractiveImageViewer({
  source,
  onClose,
  onError,
  visible,
  maxZoom = 5,
}: InteractiveImageViewerProps) {
  const { width: deviceWidth, height: deviceHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [showLoader, setShowLoader] = useState(true);
  // image size as shared value for direct usage in worklets
  const imageSize = useSharedValue<{
    width?: number;
    height?: number;
  }>({});

  // Core state: Co (center in origin space) and scale
  // All other values (offset, transforms) derive from these
  const scale = useSharedValue(1);
  // this value should **NOT** be used directly outside the "Pinch" gesture
  const activeScale = useSharedValue(1);
  // Co is the center point in Origin Space that we want to view
  const Co = useSharedValue({ x: deviceWidth / 2, y: deviceHeight / 2 });

  const isAndroid = Platform.OS === "android";
  // Platform-specific auto-hide for iOS, this is used to hide the control bar
  // after a specific time
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Store the Co value at the start of pan for reference
  const gestureStartCo = useSharedValue({
    x: deviceWidth / 2,
    y: deviceHeight / 2,
  });

  // Controls overlay visibility
  const controlsVisible = useSharedValue(false);

  // offset is derived from Co and device center (both in origin space)
  const offset = useDerivedValue(() => {
    return {
      x: deviceWidth / 2 - Co.value.x,
      y: deviceHeight / 2 - Co.value.y,
    };
  });

  /**
   * update the imageSize shared value upon image load completion
   */
  const handleOnImageLoad = (e: ImageLoadEventData) => {
    const { width, height } = e.source;
    if (!width || !height) return;
    imageSize.value = { width, height };
    setShowLoader(false);
  };

  const resetAnimation = () => {
    "worklet";
    activeScale.value = withSpring(1);
    scale.value = withSpring(1);
    Co.value = { x: deviceWidth / 2, y: deviceHeight / 2 };
    controlsVisible.value = false;
  };

  const pinchGesture = Gesture.Pinch()
    .onStart((event) => {
      if (!imageSize.value.width || !imageSize.value.height) {
        return;
      }
      if (!isAndroid) controlsVisible.value = false;
    })
    .onUpdate((event) => {
      if (!imageSize.value.width || !imageSize.value.height) {
        return;
      }

      activeScale.value = Math.min(
        Math.max(event.scale * scale.value, 1 - 1 / maxZoom),
        maxZoom
      );
    })
    .onEnd((event) => {
      const { width: imgWidth, height: imgHeight } = imageSize.value;
      if (!imgHeight || !imgWidth) return;
      let zoomLevel = Math.min(
        Math.max(event.scale * scale.value, 1 - 1 / maxZoom),
        maxZoom
      );
      if (zoomLevel < 1) {
        resetAnimation();
        return;
      }
      if (zoomLevel > maxZoom) {
        zoomLevel = maxZoom;
      }

      // The image is not being centered at the end of the pinch gesture any
      // longer because this behavior is actually not really intuitive because
      // during the gesture the user is not seeing the translation to the
      // location but at the end suddently there appears to be a "jump" to
      // a new position almost which can be disorienting
      activeScale.value = zoomLevel;
      scale.value = zoomLevel;
    });

  const panGesture = Gesture.Pan()
    .onStart((event) => {
      // Store the current Co at the start of the pan
      gestureStartCo.value = { ...Co.value };
      if (!isAndroid) {
        controlsVisible.value = false;
      }
    })
    .onUpdate((event) => {
      if (
        scale.value <= 1 ||
        !imageSize.value.width ||
        !imageSize.value.height
      ) {
        return;
      }

      // Convert pan translation to origin space
      const deltaInOriginSpace = toOriginSpace(
        {
          x: event.translationX,
          y: event.translationY,
        },
        scale.value
      );

      // Update Co continuously during pan for smooth interaction
      // Note: Pan translation moves opposite to the image, so we subtract
      Co.value = {
        x: gestureStartCo.value.x - deltaInOriginSpace.x,
        y: gestureStartCo.value.y - deltaInOriginSpace.y,
      };
    })
    .onEnd((event) => {
      // this is just a type guard
      const { width: imgWidth, height: imgHeight } = imageSize.value;
      if (scale.value <= 1 || !imgHeight || !imgWidth) {
        return;
      }

      // Convert final pan translation to origin space
      const deltaInOriginSpace = toOriginSpace(
        {
          x: event.translationX,
          y: event.translationY,
        },
        scale.value
      );

      // Calculate proposed center (pan moves opposite to image movement)
      const proposedCenter = {
        x: gestureStartCo.value.x - deltaInOriginSpace.x,
        y: gestureStartCo.value.y - deltaInOriginSpace.y,
      };

      const translationNeeded = translateToViewable(
        proposedCenter,
        { width: deviceWidth, height: deviceHeight },
        { width: imgWidth, height: imgHeight },
        activeScale.value
      );

      // Update Co - offset will derive automatically
      Co.value = {
        x: proposedCenter.x + translationNeeded.x,
        y: proposedCenter.y + translationNeeded.y,
      };
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((event) => {
      const { width: imgWidth, height: imgHeight } = imageSize.value;
      if (!imgWidth || !imgHeight) return;

      if (!isAndroid) {
        controlsVisible.value = false;
      }

      // This ensures that the image zoom upto 2x by default
      const zoomLevel = 2;

      // get the center of the tap
      // Step 1: Calculate delta from focal point to device center (in scale space)
      const deltaInScale = delta(
        { x: event.x, y: event.y },
        { x: deviceWidth / 2, y: deviceHeight / 2 }
      );

      // Step 2: Convert delta to origin space using the reference scale
      // (scale.value is the scale before this pinch began)
      const deltaInOriginSpace = toOriginSpace(deltaInScale, scale.value);

      // Step 3: Calculate proposed center in origin space
      const proposedCenter = {
        x: Co.value.x + deltaInOriginSpace.x,
        y: Co.value.y + deltaInOriginSpace.y,
      };

      const translationNeeded = translateToViewable(
        proposedCenter,
        { width: deviceWidth, height: deviceHeight },
        { width: imgWidth, height: imgHeight },
        zoomLevel
      );

      // translate to this new position
      // Update Co - offset will derive automatically
      Co.value = {
        x: proposedCenter.x + translationNeeded.x,
        y: proposedCenter.y + translationNeeded.y,
      };
      activeScale.value = zoomLevel;
      scale.value = zoomLevel;
    });

  const scheduleHideControls = () => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    // Set new timeout to hide controls
    timeoutRef.current = setTimeout(() => {
      controlsVisible.value = false;
    }, 3000);
  };

  const showControls = Gesture.Tap()
    .numberOfTaps(1)
    .onEnd(() => {
      controlsVisible.value = !controlsVisible.value;
      if (controlsVisible.value && !isAndroid) {
        scheduleOnRN(scheduleHideControls);
      }
    });

  const composedGesture = Gesture.Exclusive(
    Gesture.Simultaneous(pinchGesture, panGesture),
    doubleTapGesture,
    showControls
  );

  const imageStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: offset.value.x * activeScale.value },
        { translateY: offset.value.y * activeScale.value },
        { scale: activeScale.value },
      ],
    };
  });

  const overlayHeight = insets.top + 48;
  const overlayStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: withTiming(controlsVisible.value ? 0 : -overlayHeight, {
            duration: 250,
          }),
        },
      ],
    };
  });

  // Reset on visibility change
  useEffect(() => {
    if (!visible) {
      resetAnimation();
      controlsVisible.value = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
  }, [visible]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <GestureHandlerRootView>
      <GestureDetector gesture={composedGesture}>
        <Animated.View
          style={[
            showLoader
              ? {
                  margin: "auto",
                  padding: spacing.XSM,
                  borderColor: colors.border.DEFAULT,
                  borderRadius: borderRadius.MD,
                  borderWidth: 2,
                  backgroundColor: colors.bg.PRIMARY,
                  width: deviceWidth * 0.66,
                  height: deviceHeight * 0.66,
                }
              : {
                  width: "100%",
                  height: "100%",
                },
          ]}
        >
          {showLoader && <DefaultLoader />}

          <AnimatedImage
            source={{ uri: source }}
            onLoad={handleOnImageLoad}
            style={[styles.content, imageStyle]}
            contentFit={"contain"}
            cachePolicy={"memory-disk"}
            onError={(error) => {
              onError
                ? onError(error)
                : Toast.show({
                    type: "error",
                    text1: "Error in loading",
                    text2: "Please close and retry opening the image",
                  });
            }}
          />
        </Animated.View>
      </GestureDetector>
      <Animated.View
        style={[
          styles.overlayBg,
          overlayStyle,
          {
            height: overlayHeight,
            paddingTop: insets.top,
          },
        ]}
      >
        <Pressable
          onPress={onClose}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.XSM,
          }}
        >
          <MaterialIcons
            name={isAndroid ? "arrow-back" : "arrow-back-ios-new"}
            size={24}
            color={colors.text.BRAND}
          />
          <Typography variant="P_MD" style={{ color: colors.text.BRAND }}>
            Back
          </Typography>
        </Pressable>
      </Animated.View>
    </GestureHandlerRootView>
  );
}

function StaticImageViewer({
  source,
  style,
  onError,
}: {
  source: string;
  style?: any;
  onError?: (error: any) => void;
}) {
  return (
    <Image
      source={{ uri: source }}
      style={[styles.content, style]}
      contentFit="contain"
      transition={500}
      onError={(error) =>
        onError
          ? onError(error)
          : Toast.show({
              type: "error",
              text1: "Error in loading image",
              text2: "Please close and retry opening the image",
            })
      }
      cachePolicy="memory-disk"
      recyclingKey={source}
    />
  );
}

export function DocumentViewer({
  visible,
  onClose,
  contentType,
  source,
  enableInteractiveImage = true,
}: DocumentViewerProps) {
  const isImage = contentType === "image";
  const isPdf = contentType === "pdf";

  if (!isImage && !isPdf) {
    // TODO: Actually throw an error instead and have the error boundary handle
    // it.
    return null;
  }

  if (isImage && enableInteractiveImage) {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={onClose}
      >
        <View style={modalStyles.backdrop} />
        <InteractiveImageViewer
          source={source}
          onClose={onClose}
          visible={visible}
          onError={(error) => {
            // TODO: Add a better error handling implementation
            console.error("Image Error:", error);
          }}
        />
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={modalStyles.backdrop} />
      <View style={modalStyles.defaultContainer}>
        <View style={modalStyles.closeButtonRow}>
          <Pressable
            onPress={onClose}
            accessibilityLabel="Close modal"
            style={modalStyles.closeButton}
          >
            <MaterialIcons name="close" size={24} color={colors.text.WHITE} />
          </Pressable>
        </View>

        <View style={modalStyles.contentCard}>
          {isImage && !enableInteractiveImage && (
            <StaticImageViewer source={source} style={styles.content} />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    height: "100%",
  },
  overlayBg: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    backgroundColor: colors.bg.PRIMARY,
    paddingHorizontal: spacing.MD,
    justifyContent: "center",
  },
});
