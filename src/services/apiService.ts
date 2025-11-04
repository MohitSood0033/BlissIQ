/* eslint-disable */
import type { ExtendedApiErrorResponse } from "@models/ApiErrorResponse";
import type { User } from "@models/User";
import type { LocalStorage } from "@typings/global";
import axios from "axios";
import { MMKV } from "react-native-mmkv";
import type { APIS } from "./routes";
import apiConfig from "@utils/apiConfig";
export const storage = new MMKV();

interface PostOptions {
  cancelToken?: any;
}

const api = axios.create({
  baseURL: apiConfig.BASE_URL,
  timeout: 10000,
});

const handleApiError = (error: ExtendedApiErrorResponse) => {
  console.log("here error", error);
  if (error.response) {
    switch (error.axiosError?.status) {
      case 401: {
        return { ...error.response, error: error.message };
      }
      default: {
        if (!error) {
          return { error: "Unknown error" };
        }

        if (error.response && error.response.data.error && !error.message) {
          return {
            ...error.response,
            error: error.response.data.error || "Network Error",
          };
        }

        if (error.response && error.response.data) {
          return error.response.data;
        }

        return { error: `${error.message}` };
      }
    }
  }
  return { error: error.message };
};

api.interceptors.request.use((config) => {
  const userData = getItem("userData");
  if (userData) {
    config.headers.Authorization = `Bearer ${userData.token}`;
  }
  return config;
});

export const get = async (endpoint: APIS, params = {}) => {
  try {
    const response = await api.get(endpoint, { params });
    return response.data;
  } catch (error: any) {
    throw handleApiError(error);
  }
};

export const post = async (endpoint: APIS, data = {}, options?: PostOptions) => {
  try {
    const response = await api.post(endpoint, data, options);
    return response.data;
  } catch (error: any) {
    throw handleApiError(error);
  }
};

export const put = async (endpoint: APIS, data = {}, options?: PostOptions) => {
  try {
    const response = await api.put(endpoint, data, options);
    return response.data;
  } catch (error: any) {
    throw handleApiError(error);
  }
};

export const removeItem = (key: LocalStorage) => {
  storage.delete(key);
};

export const remove = async (endpoint: APIS) => {
  try {
    const response = await api.delete(endpoint);
    return response.data;
  } catch (error: any) {
    throw handleApiError(error);
  }
};

export const setItem = (key: LocalStorage, value: any) => {
  storage.set(key, JSON.stringify(value));
};

export const getItem = (key: LocalStorage): User | null => {
  const jsonUser = storage.getString(key);
  if (jsonUser) {
    try {
      const userObject: User = JSON.parse(jsonUser);
      return userObject;
    } catch (error) {
      console.log("Error parsing user data:", error);
      return null;
    }
  } else {
    console.log("No data found for the key:", key);
    return null;
  }
};

export const clearAllItem = () => storage.clearAll();
