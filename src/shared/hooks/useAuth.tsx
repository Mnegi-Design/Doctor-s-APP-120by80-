import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import * as SecureStore from "expo-secure-store";

import { Api } from "data/api";

import { _UpdateAppVersion } from "./UpdateLink";
import { DefaultLoader } from "shared/components";

const USER_DATA_STORAGE_KEY = "APP_USER_DETAILS";
function loadAuthData() {
  return SecureStore.getItemAsync(USER_DATA_STORAGE_KEY);
}
function setAuthData(data: string) {
  return SecureStore.setItemAsync(USER_DATA_STORAGE_KEY, data);
}

const authStatuses = {
  unknown: "unknown",
  pending: "pending",
  loggedIn: "loggedIn",
  unauthorized: "unauthorized",
} as const;
type AuthStatuses = (typeof authStatuses)[keyof typeof authStatuses];

interface User {
  id: number;
  name: string;
  mobile: string;
  email: string;
  type: "Doctor";
  isApproved: number;
  profileSubmitted: boolean;
}

// TODO: Add a function to calculate the expiry time of the token
interface AuthState {
  expiresAt?: string;
  user: User;
  baseUrl: string;
  token: string;
}

interface NewUserVerification {
  name: string;
  mobile: string;
  email: string;
  mobileOtp: string;
  emailOtp: string;
}

type AuthCntxtMethods = {
  logOut: () => void;
  requestOtp: (mobile: string) => Promise<{ message: string } | void>;
  validateOtp: (mobile: string, otp: string) => Promise<AuthState>;
  clearAuthentication: () => void;
  loginStatus: AuthStatuses;
  api: Api;
  createAccount: (name: string, mobile: string, email: string) => Promise<void>;
  verifyDetails: (details: NewUserVerification) => Promise<AuthState>;
  profileSubmitted: () => void;
};
type AuthCntxt = AuthCntxtMethods & { userDetail: AuthState | null };
type AuthCntxtValues = AuthCntxt & { userDetail: AuthState };

export const AuthContext = createContext<AuthCntxt | null>(null);

type ReducerAction =
  | {
      type: "RESTORE_TOKEN" | "LOG_IN";
      payload: AuthState;
    }
  | {
      type: "NOT_FOUND" | "LOG_OUT";
      payload: null;
    };
function authReducer(_: AuthState | null | undefined, action: ReducerAction) {
  switch (action.type) {
    case "RESTORE_TOKEN":
    case "LOG_IN":
      return {
        ...action.payload,
      };
    case "NOT_FOUND":
    case "LOG_OUT":
      return null;
    default:
      throw Error("Invalid action performed...");
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [loginStatus, setLoginStatus] = useState<AuthStatuses>(
    authStatuses.unknown
  );
  const [authState, dispatch] = useReducer(authReducer, null);
  const [state, setState] = useState({
    appVersionOkay: true,
    policiesOkay: [] as string[],
  });

  const api = useMemo(() => {
    return new Api(authState?.baseUrl, authState?.token);
  }, [authState?.baseUrl, authState?.token]);

  // TODO: Remove this once the refresh token is functional and instead
  // invoke that endpoint to get the current status instead of attempting
  // to set this locally
  const profileSubmitted = useCallback(async () => {
    if (!authState) return;
    const newAuthState = {
      ...authState,
      user: { ...authState.user, profileSubmitted: true },
    };
    dispatch({
      type: "LOG_IN",
      payload: newAuthState,
    });
    await setAuthData(
      JSON.stringify({ authData: newAuthState, baseUrl: api.baseurl })
    );
  }, [authState, api.baseurl]);

  const retrieveUserDetailStorage =
    useCallback(async (): Promise<ReducerAction> => {
      setLoginStatus(authStatuses.unknown);
      const storedUserDetail = await loadAuthData();
      console.log("\n\n\nstored user detail: \n\n\n", storedUserDetail);

      if (!storedUserDetail) {
        return { type: "NOT_FOUND", payload: null };
      }

      const data = JSON.parse(storedUserDetail) as {
        authData: AuthState;
        baseUrl: string;
      };
      console.log("Data: ", data);
      if (!data.authData.user) {
        // if no user exists, then logout the user to clear the
        // storage data as well
        logOut();
        return { type: "NOT_FOUND", payload: null };
      }
      // TODO: This is only temporary, once the ws and notification service
      // is functional, we can remove this refreshUser call or keep this
      // conditional based on maybe approval status or profile submitted
      try {
        const { token, baseUrl, expiresAt, user: storedUser } = data.authData;
        const { user } = await Api.getProfile(storedUser.id, token, baseUrl);
        const authData = {
          token,
          user: { ...user, profileSubmitted: user.status === 3 },
          expiresAt: expiresAt ?? "",
          baseUrl: baseUrl,
        } satisfies AuthState;
        return {
          type: "RESTORE_TOKEN",
          payload: authData,
        };
      } catch (e) {
        // All errors here actually are handled the same way
        // logOut is being called because the data is not being reset
        // otherwise, the locally stored data i.e.
        // TODO: Review if instead of logout, the erase should be done here
        // manually
        logOut();
        return { type: "NOT_FOUND", payload: null };
      }
    }, []);

  useEffect(() => {
    retrieveUserDetailStorage().then((d) => {
      if (d.type === "RESTORE_TOKEN") {
        dispatch(d);
        setLoginStatus(authStatuses.loggedIn);
        // if there is a different in baseUrl, token, etc. then
        // this should be updated
        // await setAuthData(JSON.stringify({ authData, baseUrl: url }));
      } else {
        dispatch(d);
        setLoginStatus(authStatuses.unauthorized);
      }
    });
    api
      .isCurrentVersionOkay()
      .then((okay) => setState((prev) => ({ ...prev, appVersionOkay: okay })))
      .catch((e) => console.log("error in retrieving app version from api"));
  }, [retrieveUserDetailStorage]);

  const requestOtp = useCallback(async (mobileNumber: string) => {
    setLoginStatus(authStatuses.pending);
    return api
      .requestOtp(mobileNumber)
      .then((d) => {
        console.log("data after posting new otp request:", d);
      })
      .catch((e) => {
        if (e.statusCode === 404) {
          setLoginStatus(authStatuses.unauthorized);
          return { message: "user not found" };
        }
        throw e;
      });
  }, [api]);

  const createAccount = useCallback(async (name: string, mobile: string, email: string) => {
    setLoginStatus(authStatuses.pending);
    return api.initiateAccountCreation(name, mobile, email).then((d) => {
      console.log("data after posting new account creation:", d);
    });
  }, [api]);

  const verifyDetails = useCallback(async (details: NewUserVerification) => {
    setLoginStatus(authStatuses.pending);
    const d = await api.verifyNewUser(details);
    const authData = {
      token: d.token,
      user: d.user,
      expiresAt: d?.expires_at,
      baseUrl: api.baseurl,
    } satisfies AuthState;
    dispatch({
      type: "LOG_IN",
      payload: authData,
    });
    await setAuthData(JSON.stringify({ authData, baseUrl: api.baseurl }));
    setLoginStatus(authStatuses.loggedIn);
    return authData;
  }, [api]);

  const validateOtp = useCallback(async (mobileNumber: string, otp: string) => {
    setLoginStatus(authStatuses.pending);
    const d = await api.validateOtp(mobileNumber, otp);
    const authData = {
      token: d.token,
      user: { ...d.user, profileSubmitted: d.user.status === 3 },
      expiresAt: d?.expires_at,
      baseUrl: api.baseurl,
    } satisfies AuthState;
    dispatch({
      type: "LOG_IN",
      payload: authData,
    });
    await setAuthData(JSON.stringify({ authData, baseUrl: api.baseurl }));
    setLoginStatus(authStatuses.loggedIn);
    return authData;
  }, [api]);

  const clearAuthentication = useCallback(async () => {
    SecureStore.deleteItemAsync(USER_DATA_STORAGE_KEY).then(() =>
      setLoginStatus(authStatuses.unauthorized)
    );
  }, []);

  const logOut = useCallback(async () => {
    try {
      setLoginStatus(authStatuses.pending);
      // Api call here

      // Fake Api response
      const responseStatus = 200;
      if (responseStatus !== 200) {
        setLoginStatus(authStatuses.loggedIn);
      } else {
        dispatch({
          type: "LOG_OUT",
          payload: null,
        });
        clearAuthentication();
      }
    } catch (err) {
      setLoginStatus(authStatuses.loggedIn);
    }
  }, [clearAuthentication]);

  // IMPORTANT: Deliberate early return pattern
  // This intentionally blocks the entire application UI when an app update is required.
  // We specifically want ONLY the update prompt to be displayed with no access to any
  // other app functionality, preventing users from using potentially incompatible features.
  // Note: This does mean AuthContext will not be available to any components while in this state,
  // which is intentional as the app should not be usable until updated.
  if (!state.appVersionOkay) {
    return <_UpdateAppVersion />;
  }

  if (state.policiesOkay.length !== 0) {
    // TODO: show the relevant policies first to the user
  }

  return (
    <AuthContext.Provider
      value={{
        userDetail: authState,
        requestOtp,
        logOut,
        loginStatus,
        validateOtp,
        clearAuthentication,
        api,
        createAccount,
        verifyDetails,
        // TODO: This is only until the api is functional
        profileSubmitted,
      }}
    >
      {loginStatus === authStatuses.unknown ? <DefaultLoader /> : children}
    </AuthContext.Provider>
  );
};

export function useUnauthAuth() {
  const isAuthValues = useContext(AuthContext);

  if (!isAuthValues) {
    // TODO: Log this error to analytics service
    throw new Error("Your Authcontext is not set. Please check ...");
  }
  return { ...isAuthValues };
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value || value.loginStatus === "unauthorized" || !value.userDetail) {
    throw new Error("unauthorized user, stack should not have been rendered");
  }

  return { ...value } as AuthCntxtValues;
}
