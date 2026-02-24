import { createContext, useRef, useState, useEffect, useContext } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import * as Linking from "expo-linking";

import { useAuth } from "./useAuth";
// import { ConfirmationModal } from "src/shared/components";
import { type NavigationProp, useNavigation } from "@react-navigation/native";
import type { ProfileCreationStackParamList } from "workflows/Onboarding/types";
import type { ApprovedUserStackParamList } from "navigations";
import { _ConfirmationModal } from "./ConfirmationModal";

const ANDROID_NOTFICATION_CHANNEL = "120by80-default-notifications";

// Initialize the notification handler
// TODO: Add handleSuccess, handleError
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    return Promise.resolve({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    });
  },
});

interface NotificationContext {
  updatePermissionRequirement: (requirement: "hard" | "soft") => void;
}

const NotificationCtx = createContext<NotificationContext | null>(null);

/**
 * This is a provider for the notification context, it is used to manage the
 * push notification permission.
 * The context depends upon the user-id and api from the useAuth hook and should
 * be used in a location where this information has been appropriately set. i.e.
 * in authenticated stacks.
 *
 * The provider renders the children by default, however when the permission
 * requirement is updated, the provider will trigger a navigation to a modal
 * style page where the permission can be requested appropriately and depending
 * upon the permission requirement the modal screen can be dismissed or not.
 * NOTE: In case the user has already denied the permission, the modal
 * redirects the user to the app settings page where they can manually enable
 * notifications.
 *
 * TODO: Create an interface which is the requirement to add to the possible
 * event listeners, the interface will be any function which return another
 * function and some key to be checked against to apply through a switch
 * statement or it could be a function which automatically only works when
 * it received the specific key. The context will then have to be updated to
 * provide a method to add to these event listeners, the idea is it can be a
 * redux/reducer type pattern where every function is provided the notification
 * or we can specify have a particular key in the notification object and filter
 * and invoke all the functions which will handle the key.
 */
export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { permissions, requestPermission } = useNotificationPermission();

  const navigation =
    useNavigation<
      NavigationProp<ProfileCreationStackParamList | ApprovedUserStackParamList>
    >();
  const [permissionRequirement, setPermissionRequirement] = useState<
    null | "hard" | "soft"
  >(null);
  // Listeners for notification events to handle notification
  const notificationListener = useRef<Notifications.EventSubscription | null>(
    null
  );
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  const showModal =
    permissionRequirement !== null &&
    !permissions.loading &&
    permissions.permission !== "granted";

  const modalCancelAction = () => {
    if (permissionRequirement === "hard") {
      return { onCancel: () => {}, text: "" };
    }
    return {
      onCancel: () => setPermissionRequirement(null),
      text: "Cancel",
    };
  };

  // This effect registers the callbacks for the notification events
  useEffect(() => {
    // This is not really very useful since this only works when the app
    // is in the foreground
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        console.log("notification received:", notification);
      });

    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("response received on notification: ", response);
        if (response.notification.request.content?.data?.type) {
          const { data } = response.notification.request.content;
          // incoming call listener
          if (data.type === "incoming_call") {
            // navigation.navigate("ConsultationStack", {
            //   screen: "CallWaiting",
            //   params: { appointmentId: data.payload.appointment_id },
            // });
          }
          // Additional listeners are added here
        }
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  /**
   * allow user to update permission requirement, setting a requirement of
   * "hard" will cause a modal to open up asking the user to provide notification
   * permissions, failing which the modal will not go away.
   *
   * if it is not an actual device, the requirement will be soft
   */
  const updatePermissionRequirement = (requirement: "hard" | "soft") => {
    if (Device.isDevice) {
      setPermissionRequirement(requirement);
    }
  };

  return (
    <NotificationCtx.Provider value={{ updatePermissionRequirement }}>
      {children}
      {permissionRequirement && showModal && (
        <_ConfirmationModal
          primaryAction={requestPermission}
          primaryActionText={"Allow"}
          secondaryAction={modalCancelAction().onCancel}
          secondaryActionText={modalCancelAction().text}
          mainText={{
            title: "Enable Notifications",
            description:
              "We need permission to notify you when new appointments are scheduled for you.",
          }}
        />
      )}
    </NotificationCtx.Provider>
  );
}

/**
 * This is a hook which returns the notification context, it is used to
 * manage the notification permission.
 *
 * @returns the notification context
 *
 * NOTE: when calling the updatePermissionRequirement function, it is
 * recommended to use the useEffect hook to ensure that the local rendering
 * is completed before the permission requirement is updated since this function
 * could possibly trigger a re-render of the component.
 *
 * @example
 * const { updatePermissionRequirement } = useNotification();
 *
 * useEffect(() => {
 *   updatePermissionRequirement("hard");
 * }, []);
 */
export function useNotification() {
  const ctx = useContext(NotificationCtx);
  if (!ctx) {
    throw new Error(
      "useNotification must be used within a NotificationProvider"
    );
  }
  return ctx;
}

/**
 * This provides a simpler interface for requesting notification permissions
 * and also registers the push token with the backend.
 *
 * This is the hook which will be used by the actual modal/page where the
 * permission is requested from the user.
 *
 * @returns the permission status and the requestPermission function
 */
function useNotificationPermission() {
  const [state, setState] = useState({
    permission: undefined as Notifications.PermissionStatus | undefined,
    error: null,
    loading: true,
  });
  const { userDetail, api } = useAuth();
  const userId = userDetail.user.id;

  useEffect(() => {
    if (Platform.OS === "android") {
      setAndroidNotificationChannel()
        .then(Notifications.getPermissionsAsync)
        .then(({ status }) => {
          setState((prev) => ({ ...prev, permission: status, loading: false }));
        })
        .catch((e) => {
          console.error(e);
          setState((prev) => ({ ...prev, error: e, loading: false }));
        });
    }
  }, []);

  async function requestPermission() {
    setState((prev) => ({ ...prev, loading: true }));
    Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
        allowCriticalAlerts: true,
      },
    })
      .then((data) => {
        // navigate the user to the settings page to manually enable notifications
        if (!data.canAskAgain) {
          Linking.openSettings();
        }
        setState((prev) => ({
          ...prev,
          permission: data.status,
          loading: false,
        }));
      })
      .catch((e) => {
        console.error(e);
        setState((prev) => ({ ...prev, error: e, loading: false }));
      });
  }

  // this is to register the push token with the backend, this isn't something which
  // should block the user, the app should be doing this in the background,
  // consider the impact of having this background task failing though
  useEffect(() => {
    if (state.permission === "granted") {
      generatePushToken()
        .then((pushToken) => {
          console.log("pushToken being sent to backend: ", pushToken);
          api.postPushToken(pushToken.data, userId.toString());
        })
        .catch((e) => {
          // TODO: Plan how to handle this error
          console.error(e);
        });
    }
  }, [state.permission]);

  return { permissions: state, requestPermission };
}

async function setAndroidNotificationChannel() {
  if (Platform.OS === "android") {
    // delete the channel if it exists
    const ch = await Notifications.getNotificationChannelAsync(
      ANDROID_NOTFICATION_CHANNEL
    );
    if (ch) {
      await Notifications.deleteNotificationChannelAsync(
        ANDROID_NOTFICATION_CHANNEL
      );
    }
    return Notifications.setNotificationChannelAsync(
      ANDROID_NOTFICATION_CHANNEL,
      {
        name: ANDROID_NOTFICATION_CHANNEL,
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
        sound: "patient_waiting.wav",
        bypassDnd: true,
        lockscreenVisibility:
          Notifications.AndroidNotificationVisibility.PUBLIC,
        audioAttributes: {
          contentType: Notifications.AndroidAudioContentType.SONIFICATION,
          usage: Notifications.AndroidAudioUsage.NOTIFICATION_RINGTONE,
        },
      }
    );
  }
  return Promise.resolve();
}

/**
 * This function generates the push token for the user, this is the token which
 * is submitted to the backend to send push notifications to this device.
 *
 * @returns Promise resolving to the push token
 *
 * @throws Error if projectId is not configured in eas.json or if expo-notifications
 * package is unable to generate the push token for whatever reason
 *
 */
async function generatePushToken() {
  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ??
    Constants?.easConfig?.projectId;
  if (!projectId) {
    // This error will be observed if the AppStack (provider) displays the content
    // unlikely to happen
    throw new Error("Missing projectId in eas.json");
  }

  return Notifications.getExpoPushTokenAsync({ projectId });
}
