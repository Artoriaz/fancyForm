import {useReducer, useEffect, useCallback} from 'react';
import {reducer} from '../reducers/formReducer';
import {validateEmailSync, validateNameSync, validateLocationSync, useAsyncNameValidation} from '../validations/formValidations';
import {fetchLocations} from '../APIs/apis';
import { initialState } from '../data/initialFormData';
const ComplexFormExample =() => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { values, touched, errors, async, locations, submitAttempted } = state;

  // Load locations
  useEffect(() => {
    let controller = new AbortController();
    dispatch({ type: "LOCATIONS_LOADING" });

    fetchLocations(controller.signal)
      .then((data) => dispatch({ type: "LOCATIONS_READY", data }))
      .catch((err) => {
        if (err?.name === "AbortError") return;
        dispatch({ type: "LOCATIONS_ERROR", error: "Failed to load locations." });
      });

    return () => controller.abort();
  }, []);

  // Sync validation (field-level). Only update error for that field.
  const validateFieldSync = useCallback((field, value) => {
    let err = null;
    if (field === "name") err = validateNameSync(value);
    if (field === "email") err = validateEmailSync(value);
    if (field === "location") err = validateLocationSync(value);
    dispatch({ type: "SET_ERROR", field, error: err });
  }, []);

  // Async name validation: enabled when user has interacted or on submit attempt
  const nameAsyncEnabled = touched.name || submitAttempted;
  useAsyncNameValidation(values.name, nameAsyncEnabled, dispatch);

  // Combine sync + async precedence for name:
  // - If sync error exists, show sync error
  // - Else if async invalid/error, show that message
  const nameErrorToShow =
    (touched.name || submitAttempted) && (errors.name || (async.name.status === "invalid" || async.name.status === "error" ? async.name.message : null));

  const emailErrorToShow = (touched.email || submitAttempted) ? errors.email : null;
  const locationErrorToShow = (touched.location || submitAttempted) ? errors.location : null;

  const isNameOk = !validateNameSync(values.name) && async.name.status !== "invalid" && async.name.status !== "error";
  const isEmailOk = !validateEmailSync(values.email);
  const isLocationOk = !validateLocationSync(values.location);
  const isLocationsReady = locations.status === "ready";

  const canSubmit =
    isNameOk &&
    isEmailOk &&
    isLocationOk &&
    isLocationsReady &&
    async.name.status !== "checking";

  function onChange(field) {
    return (e) => {
      const value = e.target.value;
      dispatch({ type: "SET_VALUE", field, value });
      // validate sync on change for fast feedback (or do it on blur if you prefer)
      validateFieldSync(field, value);
    };
  }

  function onBlur(field) {
    return () => dispatch({ type: "SET_TOUCHED", field });
  }

  function onSubmit(e) {
    e.preventDefault();
    dispatch({ type: "SUBMIT_ATTEMPT" });

    // Run full sync validation (in a real app you might centralize this)
    validateFieldSync("name", values.name);
    validateFieldSync("email", values.email);
    validateFieldSync("location", values.location);

    if (!canSubmit) {
      // Optionally focus first invalid field (senior UX touch)
      const firstInvalidId =
        validateNameSync(values.name) || async.name.status === "invalid" || async.name.status === "error"
          ? "name"
          : validateEmailSync(values.email)
          ? "email"
          : validateLocationSync(values.location)
          ? "location"
          : null;
      if (firstInvalidId) document.getElementById(firstInvalidId)?.focus();
      return;
    }

    alert(`Submitted: ${JSON.stringify(values, null, 2)}`);
  }

  return (
    <form onSubmit={onSubmit} style={{ maxWidth: 520 }}>
      <h2>Complex Form Example</h2>

      {/* Name */}
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="name">Name</label>
        <input
          id="name"
          value={values.name}
          onChange={onChange("name")}
          onBlur={onBlur("name")}
          aria-invalid={!!nameErrorToShow}
          aria-describedby="nameHelp nameError"
          style={{ display: "block", width: "100%", padding: 8 }}
        />
        <div id="nameHelp" style={{ fontSize: 12, opacity: 0.8 }}>
          {async.name.status === "checking" ? "Checking…" : "Choose a unique name."}
        </div>
        {nameErrorToShow && (
          <div id="nameError" role="alert" style={{ color: "crimson", marginTop: 4 }}>
            {nameErrorToShow}
          </div>
        )}
        {!nameErrorToShow && (touched.name || submitAttempted) && async.name.status === "valid" && (
          <div style={{ color: "green", marginTop: 4 }}>Name is available.</div>
        )}
      </div>

      {/* Email */}
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          value={values.email}
          onChange={onChange("email")}
          onBlur={onBlur("email")}
          aria-invalid={!!emailErrorToShow}
          aria-describedby="emailError"
          style={{ display: "block", width: "100%", padding: 8 }}
        />
        {emailErrorToShow && (
          <div id="emailError" role="alert" style={{ color: "crimson", marginTop: 4 }}>
            {emailErrorToShow}
          </div>
        )}
      </div>

      {/* Location */}
      <div style={{ marginBottom: 12 }}>
        <label htmlFor="location">Location</label>
        {locations.status === "loading" && <div>Loading locations…</div>}
        {locations.status === "error" && (
          <div role="alert" style={{ color: "crimson" }}>
            {locations.error}{" "}
            <button
              type="button"
              onClick={() => {
                // simple retry: re-run effect logic inline
                const controller = new AbortController();
                dispatch({ type: "LOCATIONS_LOADING" });
                fetchLocations(controller.signal)
                  .then((data) => dispatch({ type: "LOCATIONS_READY", data }))
                  .catch((err) => {
                    if (err?.name === "AbortError") return;
                    dispatch({ type: "LOCATIONS_ERROR", error: "Failed to load locations." });
                  });
              }}
            >
              Retry
            </button>
          </div>
        )}
        {locations.status === "ready" && (
          <select
            id="location"
            value={values.location}
            onChange={onChange("location")}
            onBlur={onBlur("location")}
            aria-invalid={!!locationErrorToShow}
            aria-describedby="locationError"
            style={{ display: "block", width: "100%", padding: 8 }}
          >
            <option value="">Select…</option>
            {locations.data.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        )}
        {locationErrorToShow && (
          <div id="locationError" role="alert" style={{ color: "crimson", marginTop: 4 }}>
            {locationErrorToShow}
          </div>
        )}
      </div>

      <button type="submit" disabled={!canSubmit} style={{ padding: "10px 14px" }}>
        {async.name.status === "checking" ? "Validating…" : "Submit"}
      </button>

      <button type="button" onClick={() => dispatch({ type: "RESET" })} style={{ marginLeft: 8, padding: "10px 14px" }}>
        Clear
      </button>
    </form>
  );
}
export default ComplexFormExample;

