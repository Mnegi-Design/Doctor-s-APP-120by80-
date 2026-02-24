import { useState, useEffect, useMemo, useCallback } from "react";
import {
  View,
  Pressable,
  StyleSheet,
  Platform,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import * as Device from "expo-device";
import { useKeepAwake } from "expo-keep-awake";

import {
  OTSession,
  OTPublisher,
  OTSubscriber,
  type OTSessionEventHandlers,
} from "opentok-react-native";

import { colors, borderRadius, spacing } from "design-constants";
import { useVideoCall, useVisit } from "../hooks";
import { DefaultLoader, Toast, Typography } from "shared/components";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Image } from "expo-image";
import {
  MAX_CALL_HEIGHT,
  MIN_CALL_HEIGHT,
  MIN_CALL_WIDTH,
  ANIMATION_DURATION,
} from "./CallStreamView";

type StreamSettings = {
  publishAudio: boolean;
  publishVideo: boolean;
  cameraPosition: "front" | "back";
};

type OTSessionConnectEvent = {
  sessionId: string;
  connection: {
    connectionId: string;
    creationTime: string;
    data: string;
  };
};

export function VideoCallScreen({
  isFullScreenView,
  toggleCallView,
}: {
  isFullScreenView: boolean;
  toggleCallView: () => void;
}) {
  useKeepAwake();
  const { top, bottom } = useSafeAreaInsets();
  const {
    endCall,
    callDetails,
    connectionStatus,
    onOtherPartyConnected,
    isEnding,
  } = useVideoCall();
  const [selectedPosition, setSelectedPosition] = useState(0);

  const fullScreenOffset = 64 + bottom;
  const collapsedInitialOffset = 24 + spacing.XSM;
  const collapsedExitOffset = 12 + spacing.XSM;
  const controlBarOffset = useSharedValue(
    isFullScreenView ? fullScreenOffset : collapsedInitialOffset
  );

  const [streamSettings, setStreamSettings] = useState<StreamSettings>({
    publishAudio: true,
    publishVideo: true,
    cameraPosition: "front",
  });

  const subscriberStreamStyles = useMemo(
    () =>
      ({
        width: MIN_CALL_WIDTH,
        height: isFullScreenView ? MAX_CALL_HEIGHT : MIN_CALL_HEIGHT,
      } satisfies ViewStyle),
    [isFullScreenView]
  );

  const publisherStreamPosition = useMemo(() => {
    const selfVideoPositions = [
      { right: spacing.MD, bottom: isFullScreenView ? 160 : 56 },
      { left: spacing.MD, bottom: isFullScreenView ? 160 : 56 },
      { left: spacing.MD, top: top },
      { right: spacing.MD, top: top },
    ];
    return {
      position: "absolute",
      ...selfVideoPositions[selectedPosition % 4],
    } satisfies ViewStyle;
  }, [top, isFullScreenView, selectedPosition]);

  const publisherStreamStyles = useMemo(
    () =>
      ({
        width: MIN_CALL_WIDTH * (isFullScreenView ? 0.25 : 0.18),
        height: isFullScreenView
          ? MAX_CALL_HEIGHT * 0.2
          : MIN_CALL_HEIGHT * 0.25,
        borderRadius: borderRadius.XXSM,
        overflow: "hidden",
      } satisfies ViewStyle),
    [isFullScreenView, selectedPosition, top]
  );

  const controlBarStyles = useAnimatedStyle(
    () => ({
      bottom: isFullScreenView
        ? controlBarOffset.value
        : controlBarOffset.value - spacing.XSM,
      position: "absolute",
    }),
    [isFullScreenView]
  );

  useEffect(() => {
    // Animate control bar with Reanimated
    if (isFullScreenView) {
      controlBarOffset.value = withTiming(fullScreenOffset, {
        duration: ANIMATION_DURATION,
      });
    } else {
      controlBarOffset.value = withTiming(collapsedExitOffset, {
        duration: ANIMATION_DURATION,
      });
    }
  }, [isFullScreenView, controlBarOffset]);

  const handleToggleView = toggleCallView;

  const toggleAudio = useCallback(() => {
    setStreamSettings((prev) => ({
      ...prev,
      publishAudio: !prev.publishAudio,
    }));
  }, []);
  const flipCamera = useCallback(() => {
    setStreamSettings((prev) => ({
      ...prev,
      cameraPosition: prev.cameraPosition === "front" ? "back" : "front",
    }));
  }, []);

  const eHandlers = useMemo(
    () =>
      ({
        sessionConnected: (e: OTSessionConnectEvent) => {
          console.log("sessionConnected at: ", new Date().toISOString());
        },
        sessionDisconnected: (e: unknown) => {
          console.log("sessionDisconnected", e);
        },
        streamCreated: (e: unknown) => {
          console.log("streamCreated: ", e, "at: ", new Date().toISOString());
        },
        streamDestroyed: (e: unknown) => {
          console.log("streamDestroyed", e);
        },
        streamPropertyChanged: (e: unknown) => {
          console.log("streamPropertyChanged", e);
        },
      } satisfies OTSessionEventHandlers),
    []
  );

  if (connectionStatus === "pending") {
    console.log("loading at: ", new Date().toISOString());
    return <DefaultLoader />;
  }

  if (callDetails.error || !callDetails.apiKey) {
    if (callDetails.error) {
      console.log("callDetails.error", callDetails.error);
    }
    return (
      <DefaultLoader message="There appears to be an issue with the call. Please try again." />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {Device.isDevice ? (
          <OTSession
            apiKey={callDetails.apiKey}
            sessionId={callDetails.sessionId}
            token={callDetails.token}
            options={
              Platform.OS === "android" ? { androidOnTop: "publisher" } : {}
            }
            eventHandlers={eHandlers}
          >
            <OTSubscriber
              style={subscriberStreamStyles}
              eventHandlers={{
                disconnected: () => {
                  console.log("Call disconnected from other party");
                  Toast.show({
                    type: "error",
                    text1: "Patient lost connectivity",
                    text2:
                      "Other side seems to have lost connectivity, please try again shortly.",
                    visibilityTime: 3000,
                  });
                  endCall();
                },
                connected: () => {
                  console.log(
                    "\n\n\n\nCall connected to other party\n\n\n\n",
                    new Date().toISOString()
                  );
                  onOtherPartyConnected();
                },
              }}
            />
            <Pressable
              onPress={() => setSelectedPosition((prev) => prev + 1)}
              style={[publisherStreamPosition]}
            >
              <OTPublisher
                properties={streamSettings}
                style={publisherStreamStyles}
                eventHandlers={{
                  streamCreated: (e) => {
                    console.log(
                      "publisher streamCreated: ",
                      e,
                      "at: ",
                      new Date().toISOString()
                    );
                  },
                }}
              />
            </Pressable>
          </OTSession>
        ) : (
          <Animated.View style={[subscriberStreamStyles]}>
            <View
              style={[
                publisherStreamStyles,
                { borderWidth: 1, borderColor: "red" },
              ]}
            >
              <Pressable
                onPress={() => setSelectedPosition((prev) => prev + 1)}
                style={[publisherStreamPosition]}
              >
                <View style={publisherStreamStyles}>
                  <Typography variant="H_SM">Your video here</Typography>
                </View>
              </Pressable>
            </View>
          </Animated.View>
        )}

        {connectionStatus === "connecting" && <ConnectingToPatientView />}
        {connectionStatus === "awaitingStream" && (
          <ConnectingToPatientView
            text="Waiting to receive video from patient side"
            initTimer={35}
          />
        )}
        {connectionStatus === "error" && (
          <ConnectingToPatientView
            text="Call disconnection failed. Tap end call to retry."
            showImage={false}
            initTimer={0}
          />
        )}
      </View>

      <View style={{ position: "absolute", top, left: spacing.MD }}>
        <OverlayButton
          onPress={handleToggleView}
          iconName={isFullScreenView ? "fullscreen-exit" : "expand"}
          label={isFullScreenView ? "exit-full-screen" : "enter-full-screen"}
          style={{ borderRadius: borderRadius.XXSM }}
          size={isFullScreenView ? 56 : 40}
        />
      </View>

      {/* TODO: this will have to be made animated in the future */}
      {(connectionStatus === "connected" || connectionStatus === "error") && (
        <Animated.View style={[styles.container, controlBarStyles]}>
          {connectionStatus === "error" ? (
            // Error state: Only show end call button
            <OverlayButton
              onPress={() => (isEnding ? undefined : endCall())}
              disabled={isEnding}
              iconName="call-end"
              label="end-call"
              style={{ backgroundColor: colors.bg.ERROR }}
              size={isFullScreenView ? 56 : 40}
            />
          ) : (
            // Connected state: Show all controls
            <>
              <OverlayButton
                onPress={toggleAudio}
                iconName={streamSettings.publishAudio ? "mic" : "mic-off"}
                label={
                  streamSettings.publishAudio ? "mute-audio" : "unmute-audio"
                }
                size={isFullScreenView ? 56 : 40}
              />
              <OverlayButton
                // isEnding ensures that the button is disabled when the call is ending
                onPress={() => (isEnding ? undefined : endCall())}
                disabled={isEnding}
                iconName="call-end"
                label="end-call"
                style={{ backgroundColor: colors.bg.ERROR }}
                size={isFullScreenView ? 56 : 40}
              />
              <OverlayButton
                onPress={flipCamera}
                iconName="flip-camera-ios"
                label={
                  streamSettings.cameraPosition === "front"
                    ? "switch-to-rear-camera"
                    : "switch-to-front-camera"
                }
                size={isFullScreenView ? 56 : 40}
              />
            </>
          )}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  darkTranslucentBg: {
    backgroundColor: "#00000055",
    // backgroundColor: colors.overlay.MODAL_BACKDROP,
  },
  button: {
    borderRadius: borderRadius.FULL,
    justifyContent: "center",
    alignItems: "center",
  },
  disabled: {
    opacity: 0.5,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: spacing.MD,
  },
});

interface OverlayButtonProps {
  onPress: () => void;
  iconName: React.ComponentProps<typeof MaterialIcons>["name"];
  label: string;
  style?: ViewStyle;
  size: number;
  disabled?: boolean;
}

function OverlayButton({
  onPress,
  iconName,
  label,
  style,
  size,
  disabled = false,
}: OverlayButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.button,
        styles.darkTranslucentBg,
        { width: size, height: size },
        style,
        disabled && styles.disabled,
      ]}
      disabled={disabled}
    >
      <MaterialIcons
        color={colors.text.WHITE}
        name={iconName}
        aria-label={label}
        size={Math.round((size * 2) / 3)}
      />
    </Pressable>
  );
}

function ConnectingToPatientView({
  showImage = true,
  text = "Connecting to patient...",
  initTimer = 55,
}: {
  showImage?: boolean;
  text?: string;
  initTimer?: number;
}) {
  const [timer, setTimer] = useState(initTimer);
  const { data } = useVisit();

  const patientPhoto = data?.visit?.patient?.profilePhotoUrl;

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => {
      clearInterval(intervalId);
      setTimer(initTimer);
    };
  }, [initTimer]);

  return (
    <View
      style={{
        flex: 1,
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      {showImage && (
        <Image source={patientPhoto} style={{ flex: 1 }} contentFit="contain" />
      )}
      <View
        style={{
          position: "absolute",
          bottom: spacing.MD,
          width: "100%",
        }}
      >
        <View
          style={{
            marginHorizontal: "auto",
            maxWidth: "80%",
            paddingHorizontal: spacing.XSM,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: colors.overlay.MODAL_BACKDROP,
          }}
        >
          <Typography variant="H_SM" color={colors.text.WHITE}>
            {text}
          </Typography>
          {initTimer > 0 && (
            <Typography
              variant="L_SM"
              color={colors.text.WHITE}
              fontWeight="REGULAR"
            >
              We'll disconnect if the call isn't answered in around {timer}
              {timer === 1 ? " second" : " seconds"}. Do not refresh the page or
              press the back button.
            </Typography>
          )}
        </View>
      </View>
    </View>
  );
}
