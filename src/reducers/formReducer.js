import { initialState } from "../data/initialFormData";
export function reducer(state, action) {
  switch (action.type) {
    case "SET_VALUE": {
      const { field, value } = action;
      return {
        ...state,
        values: { ...state.values, [field]: value },
      };
    }
    case "test": {
      const {touch, code} = action;
      return {
        ...state,
        values: {...state.values, newField: touch, code: "26"},
      }
    }
    case "SET_TOUCHED": {
      const { field } = action;
      return {
        ...state,
        touched: { ...state.touched, [field]: true },
      };
    }
    case "SET_ERROR": {
      const { field, error } = action;
      return {
        ...state,
        errors: { ...state.errors, [field]: error },
      };
    }
    case "SET_ASYNC_NAME": {
      return {
        ...state,
        async: {
          ...state.async,
          name: { ...state.async.name, ...action.payload },
        },
      };
    }
    case "LOCATIONS_LOADING":
      return { ...state, locations: { status: "loading", data: [], error: null } };
    case "LOCATIONS_READY":
      return { ...state, locations: { status: "ready", data: action.data, error: null } };
    case "LOCATIONS_ERROR":
      return { ...state, locations: { status: "error", data: [], error: action.error } };
    case "SUBMIT_ATTEMPT":
      return { ...state, submitAttempted: true, touched: { name: true, email: true, location: true } };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}