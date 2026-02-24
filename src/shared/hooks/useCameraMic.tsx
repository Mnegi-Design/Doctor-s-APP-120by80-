import { createContext, useState, useContext, useEffect } from "react";
import * as Device from "expo-device";
import { useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import * as Linking from "expo-linking";

import { _ConfirmationModal } from "./ConfirmationModal";

import type { PermissionStatus } from "expo-camera";

interface CameraMicContext {
  updatePermissionRequirement: (requirement: "hard" | "soft") => void;
  permissions: {
    camera: ReturnType<typeof useCameraPermission>["permissions"];
    microphone: ReturnType<typeof useMicrophonePermission>["permissions"];
  };
}

const CameraMicCtx = createContext<CameraMicContext | null>(null);

/**
 * This is a provider for the camera and microphone permissions context.
 * It manages permissions for both camera and microphone access, which are
 * essential for video calls and both the permissions are handled in this
 * single provider for convenience.
 *
 * The provider renders the children unless a permission requirement is set,
 * in which case a modal shows up which appropriately handles the process of
 * requesting permissions. If the user has already denied permissions, it
 * redirects them to the app settings page where they can manually enable
 * camera and microphone access.
 *
 * This provider combines the management of 2 permissions into a single provider
 */
export function CameraMicProvider({ children }: { children: React.ReactNode }) {
  const [permissionRequirement, setPermissionRequirement] = useState<
    null | "hard" | "soft"
  >(null);

  const {
    permissions: camPermission,
    requestPermission: requestCamPermission,
  } = useCameraPermission();

  const {
    permissions: micPermission,
    requestPermission: requestMicPermission,
  } = useMicrophonePermission();

  // simple variables to identify the case being handled
  const camPermissionOkay =
    !camPermission.loading && camPermission.permission === "granted";
  const micPermissionOkay =
    !micPermission.loading && micPermission.permission === "granted";
  // This definition of showModal is important as it prevent the modal from
  // showing up when the user has already granted permissions, allowing a
  // graceful fall-through condition and preventing us from handling the
  // null case
  const showModal =
    permissionRequirement !== null &&
    (!camPermissionOkay || !micPermissionOkay);
  // take camera permission first, if both are granted, the modal
  // will not show up hence null case is not to be considered here
  const modalFor: "camera" | "microphone" = !camPermissionOkay
    ? "camera"
    : "microphone";
  const requestPermission =
    modalFor === "camera" ? requestCamPermission : requestMicPermission;

  const modalCancelAction = () => {
    // ensure user cannot dismiss the modal for a hard requirement
    if (permissionRequirement === "hard") {
      return { onCancel: () => {}, text: "" };
    }
    return { onCancel: () => setPermissionRequirement(null), text: "Cancel" };
  };

  /**
   * allow user to update permission requirement, setting a requirement of
   * "hard" will cause a modal to open up asking the user to provide camera
   * and microphone permissions, failing which the modal will not go away.
   *
   * if it is not an actual device, the requirement will be null
   */
  const updatePermissionRequirement = (requirement: "hard" | "soft") => {
    if (Device.isDevice) {
      setPermissionRequirement(requirement);
    }
  };

  return (
    <CameraMicCtx.Provider
      value={{
        updatePermissionRequirement,
        permissions: {
          camera: camPermission,
          microphone: micPermission,
        },
      }}
    >
      {children}
      {permissionRequirement && showModal && (
        <_ConfirmationModal
          primaryAction={requestPermission}
          primaryActionText={"Allow"}
          secondaryAction={modalCancelAction().onCancel}
          secondaryActionText={modalCancelAction().text}
          mainText={permissionText(permissionRequirement, modalFor)}
        />
      )}
    </CameraMicCtx.Provider>
  );
}

function permissionText(
  type: "hard" | "soft",
  permissionFor: "camera" | "microphone"
) {
  let feature = permissionFor.toLowerCase();
  if (!["hard", "soft"].includes(type)) {
    throw new Error("Invalid permission type");
  }
  if (!["camera", "microphone"].includes(feature)) {
    throw new Error("Invalid permission feature");
  }
  return {
    title: "Enable Camera and Microphone",
    description:
      "Allow camera and microphone access to use 120by80 during video calls",
  };
}

/**
 * This is a hook which returns the camera and microphone context. It is used to
 * manage camera and microphone permissions.
 *
 * @returns the camera and microphone context
 *
 * NOTE: when calling the updatePermissionRequirement function, it is
 * recommended to use the useEffect hook to ensure that the local rendering
 * is completed before the permission requirement is updated since this function
 * could possibly trigger a re-render of the component.
 *
 * @example
 * const { updatePermissionRequirement } = useCameraMic();
 *
 * useEffect(() => {
 *   updatePermissionRequirement("hard");
 * }, []);
 */
export function useCameraMic() {
  const ctx = useContext(CameraMicCtx);
  if (!ctx) {
    throw new Error("useCameraMic must be used within a CameraMicProvider");
  }
  return ctx;
}

/**
 * This wraps the permission request for camera and neatly handles the case
 * for when the user has denied the permission and re-request cannot be asked.
 */
function useCameraPermission() {
  const [state, setState] = useState({
    permission: undefined as PermissionStatus | undefined,
    error: null as unknown | null,
    loading: true,
  });
  const [permissions, requestPermissions] = useCameraPermissions();

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      loading: false,
      permission: permissions?.status,
    }));
  }, [permissions]);

  function requestPermission() {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    requestPermissions()
      .then((data) => {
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
        // TODO: probably notify the server or some error logging service?
        console.error(e);
        setState((prev) => ({ ...prev, error: e, loading: false }));
      });
  }

  return { permissions: state, requestPermission };
}

/**
 * This wraps the permission request for microphone and neatly handles the case
 * for when the user has denied the permission and re-request cannot be asked.
 */
function useMicrophonePermission() {
  const [state, setState] = useState({
    permission: undefined as PermissionStatus | undefined,
    error: null as unknown | null,
    loading: true,
  });
  const [permissions, requestPermissions] = useMicrophonePermissions();

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      loading: false,
      permission: permissions?.status,
    }));
  }, [permissions]);

  function requestPermission() {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    requestPermissions()
      .then((data) => {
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
        // TODO: probably notify the server or some error logging service?
        console.error(e);
        setState((prev) => ({ ...prev, error: e, loading: false }));
      });
  }

  return { permissions: state, requestPermission };
}
