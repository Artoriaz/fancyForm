import { checkNameTaken } from "../APIs/apis";
import React from 'react';
export const  validateNameSync = (name) => {
  const t = name.trim();
  if (!t) return "Name is required.";
  if (t.length < 2) return "Name must be at least 2 characters.";
  if (!/^[a-zA-Z0-9 _-]+$/.test(t)) return "Name contains invalid characters.";
  return null;
}

export const  validateEmailSync = (email) => {
  const t = email.trim();
  if (!t) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return "Enter a valid email address.";
  return null;
}

export const  validateLocationSync = (location) => {
  if (!location) return "Location is required.";
  return null;
}

export const useAsyncNameValidation = (nameValue, enabled, dispatch) => {
  const cacheRef = React.useRef(new Map()); // name -> { taken: boolean }
  const abortRef = React.useRef(null);
  const reqIdRef = React.useRef(0);

  React.useEffect(() => {
    if (!enabled) {
      dispatch({ type: "SET_ASYNC_NAME", payload: { status: "idle", message: null } });
      return;
    }

    const name = nameValue.trim();
    const syncError = validateNameSync(name);
    if (syncError) {
      // If sync is invalid, don’t call async at all.
      dispatch({ type: "SET_ASYNC_NAME", payload: { status: "idle", message: null } });
      return;
    }

    // Cache hit
    if (cacheRef.current.has(name.toLowerCase())) {
      const { taken } = cacheRef.current.get(name.toLowerCase());
      dispatch({
        type: "SET_ASYNC_NAME",
        payload: taken
          ? { status: "invalid", message: "This name has already been taken." }
          : { status: "valid", message: null },
      });
      return;
    }

    // Debounce
    const myReqId = ++reqIdRef.current;
    dispatch({ type: "SET_ASYNC_NAME", payload: { status: "checking", message: "Checking availability…" } });

    const handle = setTimeout(async () => {
      // Abort previous
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const taken = await checkNameTaken(name, controller.signal);

        // Stale response check
        if (myReqId !== reqIdRef.current) return;

        cacheRef.current.set(name.toLowerCase(), { taken });

        dispatch({
          type: "SET_ASYNC_NAME",
          payload: taken
            ? { status: "invalid", message: "This name has already been taken." }
            : { status: "valid", message: null },
        });
      } catch (err) {
        if (err?.name === "AbortError") return;
        if (myReqId !== reqIdRef.current) return;

        dispatch({
          type: "SET_ASYNC_NAME",
          payload: { status: "error", message: "Could not validate name. Please try again." },
        });
      }
    }, 400);

    return () => clearTimeout(handle);
  }, [nameValue, enabled, dispatch]);
}
