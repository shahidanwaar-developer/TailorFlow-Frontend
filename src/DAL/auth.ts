import { invokeApi } from "./invokeApi";

export const register_admin = async (data: any) => {
  const requestObj = {
    path: `api/auth/register_admin`,
    method: "POST",
    postData: data,
  };

  return invokeApi(requestObj);
};

export const login_admin = async (data: any) => {
  const requestObj = {
    path: `api/auth/login_admin`,
    method: "POST",
    postData: data,
  };

  return invokeApi(requestObj);
};