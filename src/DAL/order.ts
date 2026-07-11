import { invokeApi } from "./invokeApi";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token") || "";

  return {
    // Authorization: token ? `Bearer ${token}` : "",
    // Keep this temporarily if any older backend middleware still reads `token`.
    token: token,
  };
};

export const get_all_orders_list = async () => {
  return invokeApi({
    path: "api/orders/get_all_orders_list",
    method: "GET",
    headers: getAuthHeaders(),
  });
};

export const create_new_order = async (data: unknown) => {
  return invokeApi({
    path: "api/orders/create_new_order",
    method: "POST",
    headers: getAuthHeaders(),
    postData: data,
  });
};

export const get_order_by_id = async (id: string) => {
  return invokeApi({
    path: `api/orders/get_order_by_id/${id}`,
    method: "GET",
    headers: getAuthHeaders(),
  });
};

export const update_order_by_id = async (data: unknown, id: string) => {
  return invokeApi({
    path: `api/orders/update_order_by_id/${id}`,
    method: "PUT",
    headers: getAuthHeaders(),
    postData: data,
  });
};

export const delete_order_by_id = async (id: string) => {
  return invokeApi({
    path: `api/orders/delete_order_by_id/${id}`,
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

export const update_order_status_by_id = async (
  data: {
    orderStatus: string;
    paymentDone?: boolean;
    pendingAmount?: number;
  },
  id: string
) => {
  return invokeApi({
    path: `api/orders/update_order_status_by_id/${id}`,
    method: "PATCH",
    headers: getAuthHeaders(),
    postData: data,
  });
};
