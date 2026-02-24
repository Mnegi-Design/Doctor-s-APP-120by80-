import { useCallback, useEffect, useState } from "react";
import { type AppointmentResponse } from "data/api";

import { useAuth } from "shared/hooks";

export function useAppointments() {
  const { api } = useAuth();

  const [state, setState] = useState({
    loading: true,
    data: [] as AppointmentResponse[],
    error: null as unknown,
  });

  // also have the params be the third item here in the deps array
  const getAppointments = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true }));
    api
      .getAppointments()
      .then((res) =>
        setState({
          error: null,
          data: res.data,
          loading: false,
        })
      )
      .catch((err) => {
        console.log("err:", err);
        setState((prev) => ({
          ...prev,
          error: err,
          loading: false,
        }));
      });
  }, [api]);

  useEffect(() => {
    getAppointments();
  }, [getAppointments]);

  // TODO: create a method to work with updating the query params

  return {
    ...state,
    reload: getAppointments,
  };
}
