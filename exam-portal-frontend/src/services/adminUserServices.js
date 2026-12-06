
import axios from "axios";

const API_URL = "/api/admin/users";

const getAuthConfig = () => {
  let token = null;

  try {
    token = JSON.parse(localStorage.getItem("jwtToken") || "null");
  } catch (error) {
    token = localStorage.getItem("jwtToken");
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Lấy danh sách tài khoản
export const getAdminUsers = async () => {
  const response = await axios.get(API_URL, getAuthConfig());
  return response.data;
};

// Lấy chi tiết tài khoản
export const getAdminUserById = async (userId) => {
  const response = await axios.get(
    `${API_URL}/${userId}`,
    getAuthConfig()
  );

  return response.data;
};

// Tạo tài khoản
export const createAdminUser = async (userData) => {
  const response = await axios.post(
    API_URL,
    userData,
    getAuthConfig()
  );

  return response.data;
};

// Cập nhật tài khoản
export const updateAdminUser = async (userId, userData) => {
  const response = await axios.put(
    `${API_URL}/${userId}`,
    userData,
    getAuthConfig()
  );

  return response.data;
};

// Khóa hoặc mở khóa tài khoản
export const updateAdminUserStatus = async (userId, active) => {
  const response = await axios.patch(
    `${API_URL}/${userId}/status`,
    null,
    {
      ...getAuthConfig(),
      params: { active },
    }
  );

  return response.data;
};
