import apiConfig from "@utils/apiConfig";
import axios, { AxiosInstance } from "axios";

const interceptorError = async (error: any): Promise<PromiseRejectedResult> =>
  Promise.reject(error);

export const createAxios = (baseURL: string, contentType?: string | undefined): AxiosInstance => {
  const instance = axios.create({ baseURL });

  instance.interceptors.request.use(async (config) => {
    // const accessToken = await AsyncStorage.getItem("@token");
    // if (accessToken) {
    //   config.headers.set("accesstoken", accessToken);
    // }
    if (contentType) {
      config.headers.set("Content-Type", contentType);
    }

    return config;
  }, interceptorError);

  instance.interceptors.response.use((response) => response, interceptorError);
  return instance;
};
export const blissIq = createAxios(apiConfig.BASE_URL);
