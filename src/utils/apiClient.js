// @config/apiClient.js
import axios from "axios";
import { getAuthHeaders, getBaseUrl } from "./apiConfig";

let showMaintenancePopup = null;
let lastFailedRequest = null;

export const setMaintenanceHandler = (handler) => {
  showMaintenancePopup = handler;
};

export const retryLastFailedRequest = async () => {
  if (lastFailedRequest) {
    try {
      const headers = await getAuthHeaders();
      const response = await apiClient.request({
        ...lastFailedRequest,
        headers: { ...lastFailedRequest.headers, ...headers },
      });
      lastFailedRequest = null; // clear if success
      return response;
    } catch (err) {
      throw err;
    }
  }
  return null;
};

const apiClient = axios.create({
  baseURL: getBaseUrl(),
  timeout: 30000,
});

apiClient.interceptors.request.use(async (config) => {
  const headers = await getAuthHeaders();
  config.headers = { ...config.headers, ...headers };
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 500) {
      lastFailedRequest = error.config; // store request
      if (showMaintenancePopup) {
        showMaintenancePopup();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
