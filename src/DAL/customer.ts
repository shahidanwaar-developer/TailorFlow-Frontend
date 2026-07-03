import { invokeApi } from "./invokeApi";

export const add_contact = async (data: any) => {
  const requestObj = {
    path: `api/contact/add_contact`,
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
      "x-sh-auth": localStorage.getItem("token"),
    },
    postData: data,
  };
  return invokeApi(requestObj);
};


export const update_contact = async (data: any, id: string) => {
  const requestObj = {
    path: `api/contact/update_contact/${id}`,
    method: "PUT",
    headers: {
      "x-sh-auth": localStorage.getItem("token"),
    },
    postData: data,
  };
  return invokeApi(requestObj);
};

export const list_contacts = async (
  page: number,
  limit: number,
  search?: string,
  status?: string,
  accountStatus?: string,
  listId?: string,
  tagId?: string,
  groupId?: string
) => {
  let path = `api/contact/list_contacts?page=${page}&limit=${limit}`;

  if (search  || status || accountStatus || listId || tagId || groupId) {
    // path += "?";

    if (accountStatus) {
      path += `&type=${accountStatus}`;
    }
    if (search) {
      path += `&search=${search}`;
    }
    if (status) {
      path += `&status=${status}`;
    }
    if (listId) {
      path += `&list=${listId}`;
    }
    if (tagId) {
      path += `&tag=${tagId}`;
    }
    if (groupId) {
      path += `&group=${groupId}`;
    }

    // remove last &
    // path = path.slice(0, -1);
  }

  const requestObj = {
    path,
    method: "GET",
    headers: {
      "x-sh-auth": localStorage.getItem("token"),
    },
  };

  return invokeApi(requestObj);
};


export const list_active_contacts = async () => {
  const requestObj = {
    path: `api/contact/list_active_contacts`,
    method: "GET",
    headers: {
      "x-sh-auth": localStorage.getItem("token"),
    },
  };
  return invokeApi(requestObj);
};


export const get_contact = async (id: any) => {
  const requestObj = {
    path: `api/contact/get_contact/${id}`,
    method: "GET",
    headers: {
      "x-sh-auth": localStorage.getItem("token"),
    },
  };
  return invokeApi(requestObj);
};

export const delete_contact = async (id: any) => {
  const requestObj = {
    path: `api/contact/delete_contact/${id}`,
    method: "DELETE",
    headers: {
      "x-sh-auth": localStorage.getItem("token"),
    },
  };
  return invokeApi(requestObj);
};

export const add_tag_to_contact = async (data: any, id: string) => {
  const requestObj = {
    path: `api/contact/add_tag_to_contact/${id}`,
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
      "x-sh-auth": localStorage.getItem("token"),
    },
    postData: data,
  };
  return invokeApi(requestObj);
};

export const add_contact_to_list = async (data: any, id: string) => {
  const requestObj = {
    path: `api/contact/add_contact_to_list/${id}`,
    method: "POST",
    headers: {
      "Content-Type": "multipart/form-data",
      "x-sh-auth": localStorage.getItem("token"),
    },
    postData: data,
  };
  return invokeApi(requestObj);
};

export const remove_tag_from_contact = async (id: any, tagId: string) => {
  const requestObj = {
    path: `api/contact/remove_tag_from_contact/${id}/${tagId}`,
    method: "DELETE",
    headers: {
      "x-sh-auth": localStorage.getItem("token"),
    },
  };
  return invokeApi(requestObj);
};


export const remove_contact_from_list = async (id: any, listId: string) => {
  const requestObj = {
    path: `api/contact/remove_contact_from_list/${id}/${listId}`,
    method: "DELETE",
    headers: {
      "x-sh-auth": localStorage.getItem("token"),
    },
  };
  return invokeApi(requestObj);
};