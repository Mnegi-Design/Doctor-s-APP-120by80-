import { canConsult, type Api } from "data/api";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth, useCameraMic, useActionCable } from "shared/hooks";
import { useVisit } from ".";
import { Toast } from "shared/components";

const ACTIVE_CALLS_STORAGE_KEY = "ACTIVE_VIDEO_CALLS";

const addActiveCall = async (visitId: string | number) => {
  try {
    const stored = await AsyncStorage.getItem(ACTIVE_CALLS_STORAGE_KEY);
    const activeCalls = stored ? JSON.parse(stored) : [];
    if (!activeCalls.includes(visitId)) {
      activeCalls.push(visitId);
      await AsyncStorage.setItem(
        ACTIVE_CALLS_STORAGE_KEY,
        JSON.stringify(activeCalls)
      );
    }
  } catch (error) {
    console.error("Failed to add active call:", error);
  }
};

const removeActiveCall = async (visitId: string | number) => {
  try {
    const stored = await AsyncStorage.getItem(ACTIVE_CALLS_STORAGE_KEY);
    if (!stored) return;

    const activeCalls = JSON.parse(stored);
    const filtered = activeCalls.filter(
      (id: string | number) => id !== visitId
    );
    await AsyncStorage.setItem(
      ACTIVE_CALLS_STORAGE_KEY,
      JSON.stringify(filtered)
    );
  } catch (error) {
    console.error("Failed to remove active call:", error);
  }
};

const getActiveCalls = async (): Promise<Array<string | number>> => {
  try {
    const stored = await AsyncStorage.getItem(ACTIVE_CALLS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to get active calls:", error);
    return [];
  }
};

const initCallDetails = () => ({
  sessionId: "",
  error: null,
  token: "",
  apiKey: "",
  patientPhoto: "" as string | undefined,
  patientName: "",
  // This is the default value and is overridden when the call is started
  streamWaitTimeSeconds: 35,
});

type ConnectionStatus =
  | "pending"
  | "connecting"
  | "connected"
  | "disconnecting"
  | "awaitingStream"
  | "error";

const VideoCallContext = createContext<{
  isOnCall: boolean;
  canStartCall: boolean;
  isInitiating: boolean;
  isEnding: boolean;
  startCall: () => void;
  endCall: (reason?: Parameters<Api["endCall"]>[1]) => void;
  connectionStatus: ConnectionStatus;
  onOtherPartyConnected: () => void;
  callDetails: {
    sessionId: string;
    error: Error | null;
    token: string;
    apiKey: string;
    patientPhoto: string | undefined;
    patientName: string;
  };
}>({
  isOnCall: false,
  canStartCall: false,
  isInitiating: false,
  isEnding: false,
  startCall: () => {},
  endCall: () => {},
  onOtherPartyConnected: () => {},
  callDetails: initCallDetails(),
  connectionStatus: "pending",
});

const unacceptablePermissions = ["denied", "undetermined", "restricted"];

/**
 * This note explains how the disconnection timer is implemented in the
 * VideoCallScreen component.
 * 1. The timer is initiated as soon as the component receives the sessionId
 * from the context (@useVideoCall hook). The timer is only ever rendered when
 * the context(hook) provides a valid(truthy) sessionId.
 * 2. If the component is unmounted and the timer exists or if the call is
 * ongoing the endCall function is called and the timer is cleared.
 * 2. The timer is cleared when the call is disconnected from the other party.
 * 3. The timer is reset when the call is connected to the other party.
 */

export function VideoCallProvider({
  children,
  currentFlowboardStatus,
}: {
  children: React.ReactNode;
  currentFlowboardStatus: string;
}) {
  const { api } = useAuth();
  const { visitInfo } = useVisit();
  const { updatePermissionRequirement, permissions } = useCameraMic();
  const { consumer } = useActionCable();
  const [isOnCall, setIsOnCall] = useState(false);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("pending");
  const connectionStatusRef = useRef(connectionStatus);
  const [callDetails, setCallDetails] = useState(initCallDetails());
  const [isInitiating, setIsInitiating] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const ringerTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const subscription = useRef<ActionCable.Subscription | null>(null);
  const isInitiatingRef = useRef(false);
  const isEndingRef = useRef(false);

  const endCall = useCallback(
    (reason?: Parameters<typeof api.endCall>[1]) => {
      // Check if already ending a call and return early
      if (isEndingRef.current) return;

      // Set the ref to prevent duplicate calls
      isEndingRef.current = true;
      setIsEnding(true);

      setConnectionStatus("disconnecting");
      // if there is a ringer timer running
      if (ringerTimer.current) {
        clearTimeout(ringerTimer.current);
        ringerTimer.current = null;
      }
      api
        .endCall(visitInfo.visitId, reason)
        .then(() => {
          setIsOnCall(false);
          // reset callDetails
          setCallDetails(initCallDetails());
          setConnectionStatus("pending");
          // Remove from active calls
          removeActiveCall(visitInfo.visitId);
        })
        .catch((e) => {
          setConnectionStatus("error");
          Toast.show({
            type: "error",
            text1: "Error ending call, please try again",
            text2: e.message,
          });
        })
        .finally(() => {
          // Reset the ref and state regardless of success or failure
          isEndingRef.current = false;
          setIsEnding(false);
        });
    },
    [visitInfo.visitId, api]
  );

  const _unansweredHandler = useCallback(() => endCall("noAnswer"), [endCall]);

  const startCall = useCallback(() => {
    // Check if already initiating a call and return early
    if (isInitiatingRef.current) return;

    if (
      unacceptablePermissions.includes(permissions.camera.permission ?? "") ||
      unacceptablePermissions.includes(permissions.microphone.permission ?? "")
    ) {
      Toast.show({
        type: "error",
        text1: "Missing Permissions",
        text2:
          "Please enable camera and microphone permissions to start the call",
      });
      updatePermissionRequirement("hard");
      return;
    }

    // Set the ref to prevent duplicate calls
    isInitiatingRef.current = true;
    setIsInitiating(true);

    // reset callDetails
    setCallDetails(initCallDetails());
    console.log("initiating call at: ", new Date().toISOString());
    api
      .startCall(visitInfo.visitId)
      .then((callDetails) => {
        console.log(
          "callDetails received: ",
          callDetails,
          "at: ",
          new Date().toISOString()
        );
        setIsOnCall(true);
        setConnectionStatus("connecting");
        setCallDetails({
          error: null,
          sessionId: callDetails.sessionId,
          token: callDetails.token,
          apiKey: callDetails.apiKey,
          patientPhoto: callDetails.patientPhoto,
          patientName: callDetails.patientName,
          streamWaitTimeSeconds: callDetails.streamWaitTimeSeconds,
        });
        ringerTimer.current = setTimeout(
          _unansweredHandler,
          callDetails.ringerTimerSeconds * 1000
        );
        console.log("callDetails set at: ", new Date().toISOString());
        // Persist this call as active
        addActiveCall(visitInfo.visitId);
      })
      .catch((error) => {
        setCallDetails((p) => ({ ...p, error }));
        setConnectionStatus("pending");
        setIsOnCall(false);
        if (error.statusCode === 409) {
          Toast.show({
            type: "error",
            text1: "Other side unavailable",
            text2:
              "The other side is on a call presently, please try again shortly",
          });
          return;
        }
        Toast.show({
          type: "error",
          text1: "Error initiating call",
          text2: "Please try again",
        });
      })
      .finally(() => {
        // Reset the ref and state regardless of success or failure
        isInitiatingRef.current = false;
        setIsInitiating(false);
      });
  }, [
    visitInfo.visitId,
    api,
    updatePermissionRequirement,
    permissions.camera.permission,
    permissions.microphone.permission,
  ]);

  // These two useEffects work together to ensure that the connectionStatus
  // ref is always kept up to date with the state, to avoid facing issues
  // with the closure being returned in the 2nd useEffect where the cleanup
  // is actually happening.
  // The objective of this cleanup is to ensure that proper call end is
  // triggered when the component is accidentally unmounted by some user action
  // like pressing the back button on the device or closing the application.
  // This guards against getting into a stuck state on the server side
  //
  // Both the states 1. connecting to other party and 2. connected to the other
  // party are being handled here.
  //
  useEffect(() => {
    connectionStatusRef.current = connectionStatus;
  }, [connectionStatus]);
  useEffect(() => {
    return () => {
      // Reset the refs on cleanup
      isInitiatingRef.current = false;
      isEndingRef.current = false;
      if (isOnCall) {
        endCall("abandoned");
      }
    };
  }, [endCall]);

  // The following code is handling the case where the call is answered by
  // the MSO and now the stream is awaited from MSO end, in this case there is an
  // extended grace period of 35 seconds permitted for the stream to be connected
  // else the call is ended by the doctor.
  const _handleCallAnsweredByMso = useCallback(() => {
    console.log("call answered by mso at: ", new Date().toISOString());
    // call answered handling should only be done if the connection status is
    // in the connecting state, i.e. the call is not yet connected
    if (connectionStatusRef.current !== "connecting") return;
    if (ringerTimer.current) {
      clearTimeout(ringerTimer.current);
      ringerTimer.current = null;
    }
    ringerTimer.current = setTimeout(
      () => endCall("streamNotConnected"),
      callDetails.streamWaitTimeSeconds * 1000
    );
    setConnectionStatus("awaitingStream");
  }, [callDetails.streamWaitTimeSeconds, endCall]);

  const connectActionCable = useCallback(() => {
    return consumer.subscriptions.create(
      {
        channel: "NotificationChannel",
        room: `visit_updates_${visitInfo.visitId}`,
        visitId: visitInfo.visitId,
      },
      {
        received(data: { data?: { type: string } }) {
          console.log(
            "\n\n\n\nreceived data: ",
            data,
            "at: ",
            new Date().toISOString()
          );
          if (data?.data?.type === "call_answered_by_mso") {
            _handleCallAnsweredByMso();
          }
        },
        connected() {
          console.log("connected to visit updates channel");
        },
        disconnected() {
          console.log("disconnected from visit updates channel");
        },
      }
    );
  }, [consumer, visitInfo.visitId, _handleCallAnsweredByMso]);

  // ActionCable subscription for visit updates
  useEffect(() => {
    if (!visitInfo.visitId) return;
    subscription.current = connectActionCable();
    return () => {
      if (subscription.current) {
        subscription.current.unsubscribe();
        subscription.current = null;
      }
    };
  }, [connectActionCable, visitInfo.visitId]);

  const _checkAbandonedCalls = useCallback(async () => {
    const activeCalls = await getActiveCalls();
    if (activeCalls.includes(visitInfo.visitId)) {
      console.log("Found abandoned call for visit:", visitInfo.visitId);
      // This should actually not be the same as abandoned, but instead it should
      // be defined as something else
      endCall("failedToDisconnect");
    }
  }, [visitInfo.visitId, endCall]);

  // Check for abandoned calls on mount & act on them
  // This can be removed once the backend is updated to handle call abandonment
  // when initiating a new call.
  useEffect(() => {
    _checkAbandonedCalls();
  }, [_checkAbandonedCalls]);

  const canStartCall = canConsult(currentFlowboardStatus);

  const onOtherPartyConnected = () => {
    setConnectionStatus("connected");
    if (ringerTimer.current) {
      clearTimeout(ringerTimer.current);
      ringerTimer.current = null;
    }
  };

  return (
    <VideoCallContext.Provider
      value={{
        isOnCall,
        canStartCall,
        isInitiating,
        isEnding,
        startCall,
        endCall,
        callDetails,
        connectionStatus,
        onOtherPartyConnected,
      }}
    >
      {children}
    </VideoCallContext.Provider>
  );
}

export function useVideoCall() {
  const context = useContext(VideoCallContext);
  if (!context) {
    throw new Error("useVideoCall must be used within a VideoCallProvider");
  }
  return context;
}
