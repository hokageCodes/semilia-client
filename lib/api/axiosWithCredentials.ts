import axios from "axios";

/** Send cookies (httpOnly JWT) on cross-origin API requests when deployed separately from the API. */
axios.defaults.withCredentials = true;
