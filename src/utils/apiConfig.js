// @config/apiConfig.js
import { MMKV } from "react-native-mmkv";

// Initialize MMKV
const storage = new MMKV();

const ENVIRONMENTS = {
  DEVELOPMENT: "https://api.app-dev.blisiq.com",
  PRODUCTION: "https://blisiq.com",
  QA: "https://app-qa.blissiq.in",
};

const API_CONFIG = {
  BASE_URL: ENVIRONMENTS.PRODUCTION,
  DEFAULT_HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};

// Token management
let authToken = null;

export const setItem = async (key, value) => {
  if (key === "userData") {
    authToken = value;
    storage.set("auth_token", value);
  }
  // You can add other key-value pairs if needed
};

export const getItem = async (key) => {
  if (key === "userData") {
    if (!authToken) {
      authToken = storage.getString("auth_token");
    }
    return authToken;
  }
  return null;
};

export const removeItem = async (key) => {
  if (key === "userData") {
    authToken = null;
    storage.delete("auth_token");
  }
};

export const getAuthHeaders = async () => {
  const token = await getItem("userData");
  return {
    ...API_CONFIG.DEFAULT_HEADERS,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const getBaseUrl = () => {
  return API_CONFIG.BASE_URL;
};

export const setEnvironment = (env) => {
  if (ENVIRONMENTS[env]) {
    API_CONFIG.BASE_URL = ENVIRONMENTS[env];
    API_CONFIG.CURRENT_ENVIRONMENT = env;
  }
};

export default {
  setItem,
  getItem,
  removeItem,
  getAuthHeaders,
  getBaseUrl,
  setEnvironment,
  ENVIRONMENTS,
  BASE_URL: API_CONFIG.BASE_URL,
};
