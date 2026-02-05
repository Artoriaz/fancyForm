export const initialState = {
  values: { name: "", email: "", location: "" },
  touched: { name: false, email: false, location: false },
  errors: { name: null, email: null, location: null }, // sync + async combined (we'll manage precedence)
  async: {
    name: { status: "idle", message: null }, // idle|checking|valid|invalid|error
  },
  locations: { status: "idle", data: [], error: null }, // idle|loading|ready|error
  submitAttempted: false,
};