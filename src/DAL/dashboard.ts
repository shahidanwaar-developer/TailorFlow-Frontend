import { invokeApi } from "./invokeApi";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "token": token,
  };
};

export const get_dashboard_stats = async () => {
  const requestObj = {
    path: "api/dashboard/get_dashboard_stats",
    method: "GET",
    headers: getAuthHeaders(),
  };
  return invokeApi(requestObj);
};