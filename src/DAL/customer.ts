import { invokeApi } from "./invokeApi";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "token": token,
  };
};

export const get_all_customers_list = async () => {
  const requestObj = {
    path: `api/customers/get_all_customers_list`,
    method: "GET",
    headers: getAuthHeaders(),
  };

  return invokeApi(requestObj);
};

export const create_new_customer = async (data: any) => {
  const requestObj = {
    path: `api/customers/create_new_customer`,
    method: "POST",
    headers: getAuthHeaders(),
    postData: data,
  };

  return invokeApi(requestObj);
};

export const get_customer_by_id = async (id: string) => {
  const requestObj = {
    path: `api/customers/get_customer_by_id/${id}`,
    method: "GET",
    headers: getAuthHeaders(),
  };

  return invokeApi(requestObj);
};

export const update_customer_by_id = async (data: any, id: string) => {
  const requestObj = {
    path: `api/customers/update_customer_by_id/${id}`,
    method: "PUT",
    headers: getAuthHeaders(),
    postData: data,
  };

  return invokeApi(requestObj);
};

export const delete_customer_by_id = async (id: string) => {
  const requestObj = {
    path: `api/customers/delete_customer_by_id/${id}`,
    method: "DELETE",
    headers: getAuthHeaders(),
  };

  return invokeApi(requestObj);
};