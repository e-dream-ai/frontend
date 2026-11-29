import axios from "axios";
import { API_URL } from "../constants/api.constants";

declare module "axios" {
  interface AxiosRequestConfig {
    skipUnauthorizedHandler?: boolean;
  }
}

export const axiosClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});
