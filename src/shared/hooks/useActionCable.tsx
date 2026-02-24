import { createContext, useContext, useEffect, useRef, useMemo } from "react";
import { createConsumer } from "@rails/actioncable";

import { useUnauthAuth } from "./useAuth";

type ActionCableContextType = {
  consumer: ReturnType<typeof createConsumer>;
};

const wsUrl = (baseUrl: string) => {
  try {
    const url = new URL(baseUrl);
    const protocol = url.protocol === "https:" ? "wss" : "ws";
    return `${protocol}://${url.host}/cable`;
  } catch (e) {
    console.error("Invalid base URL for websocket:", e);
    throw new Error("Failed to construct WebSocket URL");
  }
};
const ActionCableContext = createContext<ActionCableContextType | null>(null);

// Action Cable requires these global event listeners to be defined,
// we stub them as no-ops since we don't need their functionality
global.addEventListener = () => {};
global.removeEventListener = () => {};

/**
 * This provider must always be placed inside the AuthProvider and should only
 * be rendered when the user is in logged in state
 */
export const ActionCableProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { api } = useUnauthAuth();

  const consumerRef = useRef<ReturnType<typeof createConsumer>>(
    createConsumer(`${wsUrl(api.baseurl)}?token=${api.authToken}`)
  );

  useEffect(() => {
    return () => {
      consumerRef.current.disconnect();
    };
  }, []);

  const contextValue = useMemo(
    () => ({ consumer: consumerRef.current }),
    []
  );

  return (
    <ActionCableContext.Provider value={contextValue}>
      {children}
    </ActionCableContext.Provider>
  );
};

/**
 * This hook can be used to get the action cable consumer, in order to use it
 * in components, a subscription can be created using the consumer and then
 * the default methods can be defined while creating the subscription to
 * have the desired functionality
 * @returns the action cable context
 *
 * @example
 * const { consumer } = useActionCable();
 * const subs = consumer.subscriptions.create({ channel: "NotificationChannel", room: "current_user_445" }, {
 *   received(data) {
 *     console.log("Received data:", data);
 *   },
 *   connected() {
 *     console.log("Connected to the channel");
 *   },
 *   disconnected() {
 *     console.log("Disconnected from the channel");
 *   },
 * });
 *
 * subs.perform("action_name", { data: "data" });
 *
 * useEffect(() => {
 *   return () => subs.unsubscribe();
 * }, []);
 */
export function useActionCable() {
  const context = useContext(ActionCableContext);
  if (!context) {
    throw new Error(
      "useActionCable must be used within an ActionCableProvider"
    );
  }
  return context;
}
