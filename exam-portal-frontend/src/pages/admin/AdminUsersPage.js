
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Form,
  Modal,
  Spinner,
  Table,
} from "react-bootstrap";
import {
  FaPlus,
  FaSearch,
  FaEdit,
  FaLock,
  FaLockOpen,
  FaSync,
  FaUsers,
} from "react-icons/fa";

import DashboardLayout from "../../components/DashboardLayout";

import {
  getAdminUsers,
  getAdminUserById,
  createAdminUser,
  updateAdminUser,
  updateAdminUserStatus,
} from "../../services/adminUserServices";

import "../../components/Dashboard.css";
import "./AdminUsersPage.css";

const ROLE_OPTIONS = ["USER", "TEACHER", "ADMIN"];

const menuItems = [
  { label: "Tổng quan", path: "/adminDashboard", icon: "home" },
  { label: "Đề kiểm tra", path: "/adminQuizzes", icon: "exams" },
  { label: "Câu hỏi", path: "/adminQuestions", icon: "results" },
  { label: "Kết quả", path: "/adminallResult", icon: "users" },
  { label: "Tài khoản", path: "/adminUsers", icon: "users" },
  { label: "Hồ sơ cá nhân", path: "/adminProfile", icon: "profile" },
];

const initialFormData = {
  firstName: "",
  lastName: "",
  username: "",
  password: "",
  phoneNumber: "",
  roles: ["USER"],
};

const getErrorMessage = (error) => {
  const data = error.response?.data;

  if (typeof data === "string") {
    return data;
  }

  if (data?.message) {
    return data.message;
  }

  if (data?.error) {
    return data.error;
  }

  return "Đã xảy ra lỗi. Vui lòng thử lại.";
};

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showModal, setShowModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [modalError, setModalError] = useState("");

  const [statusUser, setStatusUser] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const keyword = search.trim().toLowerCase();

      const fullName =
        `${user.firstName || ""} ${user.lastName || ""}`.toLowerCase();

      const matchesSearch =
        !keyword ||
        fullName.includes(keyword) ||
        (user.username || "").toLowerCase().includes(keyword) ||
        String(user.userId).includes(keyword);

      const roles = user.roles || [];

      const matchesRole =
        roleFilter === "ALL" || roles.includes(roleFilter);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && user.active) ||
        (statusFilter === "INACTIVE" && !user.active);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingUserId(null);
    setFormData({ ...initialFormData });
    setModalError("");
    setShowModal(true);
  };

  const openEditModal = async (userId) => {
    setModalError("");
    setError("");

    try {
      const user = await getAdminUserById(userId);

      setEditingUserId(userId);
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        username: user.username || "",
        password: "",
        phoneNumber: user.phoneNumber || "",
        roles: user.roles || ["USER"],
      });

      setShowModal(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingUserId(null);
    setFormData({ ...initialFormData });
    setModalError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleRoleChange = (event) => {
    const selectedRoles = Array.from(
      event.target.selectedOptions,
      (option) => option.value
    );

    setFormData((previous) => ({
      ...previous,
      roles: selectedRoles,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setModalError("");
    setError("");
    setSuccess("");

    try {
      if (!formData.roles.length) {
        setModalError("Vui lòng chọn ít nhất một vai trò.");
        return;
      }

      if (editingUserId) {
        const updateData = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phoneNumber: formData.phoneNumber.trim(),
          roles: formData.roles,
        };

        await updateAdminUser(editingUserId, updateData);

        setSuccess("Cập nhật tài khoản thành công!");
      } else {
        const createData = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          username: formData.username.trim(),
          password: formData.password,
          phoneNumber: formData.phoneNumber.trim(),
          roles: formData.roles,
        };

        await createAdminUser(createData);

        setSuccess("Tạo tài khoản thành công!");
      }

      setShowModal(false);
      setFormData({ ...initialFormData });

      await loadUsers();
    } catch (err) {
      setModalError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async () => {
    if (!statusUser) return;

    setStatusLoading(true);
    setError("");
    setSuccess("");

    try {
      await updateAdminUserStatus(
        statusUser.userId,
        !statusUser.active
      );

      setSuccess(
        statusUser.active
          ? "Đã khóa tài khoản thành công!"
          : "Đã mở khóa tài khoản thành công!"
      );

      setStatusUser(null);
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
      setStatusUser(null);
    } finally {
      setStatusLoading(false);
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case "ADMIN":
        return "Quản trị viên";
      case "TEACHER":
        return "Giảng viên";
      case "USER":
        return "Học viên";
      default:
        return role;
    }
  };

  return (
    <DashboardLayout
      role="Admin"
      title="Quản lý tài khoản"
      subtitle="Quản lý tài khoản quản trị viên, giảng viên và học viên."
      menuItems={menuItems}
    >
      <div className="adminUsersPage">
        <div className="adminUsersPage__header">
          <div>
            <h2>
              <FaUsers className="me-2" />
              Danh sách tài khoản
            </h2>
            <p>Quản lý và theo dõi các tài khoản trong hệ thống.</p>
          </div>

          <Button onClick={openCreateModal}>
            <FaPlus className="me-2" />
            Thêm tài khoản
          </Button>
        </div>

        {error && (
          <Alert
            variant="danger"
            dismissible
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            variant="success"
            dismissible
            onClose={() => setSuccess("")}
          >
            {success}
          </Alert>
        )}

        <div className="adminUsersPage__toolbar">
          <div className="adminUsersPage__search">
            <FaSearch />
            <Form.Control
              type="text"
              placeholder="Tìm theo tên, username hoặc ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Form.Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">Tất cả vai trò</option>
            <option value="ADMIN">Quản trị viên</option>
            <option value="TEACHER">Giảng viên</option>
            <option value="USER">Học viên</option>
          </Form.Select>

          <Form.Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang hoạt động</option>
            <option value="INACTIVE">Đã khóa</option>
          </Form.Select>

          <Button
            variant="outline-secondary"
            onClick={loadUsers}
            disabled={loading}
            title="Tải lại danh sách"
          >
            <FaSync />
          </Button>
        </div>

        <div className="adminUsersPage__summary">
          <span>
            Tổng số tài khoản: <strong>{users.length}</strong>
          </span>
          <span>
            Đang hiển thị: <strong>{filteredUsers.length}</strong>
          </span>
        </div>

        <div className="adminUsersPage__tableWrapper">
          {loading ? (
            <div className="adminUsersPage__loading">
              <Spinner animation="border" />
              <p>Đang tải danh sách tài khoản...</p>
            </div>
          ) : (
            <Table responsive hover className="adminUsersPage__table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Họ và tên</th>
                  <th>Username</th>
                  <th>Số điện thoại</th>
                  <th>Vai trò</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-4">
                      Không tìm thấy tài khoản phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.userId}>
                      <td>{user.userId}</td>

                      <td>
                        <strong>
                          {`${user.firstName || ""} ${
                            user.lastName || ""
                          }`.trim() || "Chưa cập nhật"}
                        </strong>
                      </td>

                      <td>{user.username}</td>

                      <td>{user.phoneNumber || "Chưa cập nhật"}</td>

                      <td>
                        <div className="adminUsersPage__roles">
                          {(user.roles || []).map((role) => (
                            <Badge
                              key={role}
                              bg={
                                role === "ADMIN"
                                  ? "danger"
                                  : role === "TEACHER"
                                  ? "primary"
                                  : "secondary"
                              }
                            >
                              {getRoleLabel(role)}
                            </Badge>
                          ))}
                        </div>
                      </td>

                      <td>
                        <Badge bg={user.active ? "success" : "secondary"}>
                          {user.active ? "Hoạt động" : "Đã khóa"}
                        </Badge>
                      </td>

                      <td>
                        <div className="adminUsersPage__actions">
                          <Button
                            size="sm"
                            variant="outline-primary"
                            title="Chỉnh sửa"
                            onClick={() => openEditModal(user.userId)}
                          >
                            <FaEdit />
                          </Button>

                          <Button
                            size="sm"
                            variant={
                              user.active
                                ? "outline-danger"
                                : "outline-success"
                            }
                            title={
                              user.active ? "Khóa tài khoản" : "Mở khóa"
                            }
                            onClick={() => setStatusUser(user)}
                          >
                            {user.active ? <FaLock /> : <FaLockOpen />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          )}
        </div>
      </div>

      <Modal show={showModal} onHide={closeModal} centered>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title>
              {editingUserId
                ? "Chỉnh sửa tài khoản"
                : "Thêm tài khoản mới"}
            </Modal.Title>
          </Modal.Header>

          <Modal.Body>
            {modalError && (
              <Alert variant="danger">{modalError}</Alert>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Họ</Form.Label>
              <Form.Control
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Tên</Form.Label>
              <Form.Control
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                maxLength={100}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Tên đăng nhập</Form.Label>
              <Form.Control
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={Boolean(editingUserId)}
                required
                maxLength={100}
              />
            </Form.Group>

            {!editingUserId && (
              <Form.Group className="mb-3">
                <Form.Label>Mật khẩu</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />
              </Form.Group>
            )}

            <Form.Group className="mb-3">
              <Form.Label>Số điện thoại</Form.Label>
              <Form.Control
                type="tel"
                name="phoneNumber"
                value={formData.phoneNumber}
                onChange={handleChange}
                maxLength={20}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Vai trò</Form.Label>
              <Form.Select
                multiple
                value={formData.roles}
                onChange={handleRoleChange}
                required
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role} value={role}>
                    {getRoleLabel(role)}
                  </option>
                ))}
              </Form.Select>

              <Form.Text className="text-muted">
                Có thể chọn nhiều vai trò bằng cách giữ Ctrl khi chọn.
              </Form.Text>
            </Form.Group>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              type="button"
              onClick={closeModal}
              disabled={saving}
            >
              Hủy
            </Button>

            <Button type="submit" disabled={saving}>
              {saving ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Đang lưu...
                </>
              ) : editingUserId ? (
                "Lưu thay đổi"
              ) : (
                "Tạo tài khoản"
              )}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal
        show={Boolean(statusUser)}
        onHide={() => !statusLoading && setStatusUser(null)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>
            {statusUser?.active
              ? "Xác nhận khóa tài khoản"
              : "Xác nhận mở khóa tài khoản"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Bạn có chắc chắn muốn{" "}
          <strong>
            {statusUser?.active ? "khóa" : "mở khóa"}
          </strong>{" "}
          tài khoản <strong>{statusUser?.username}</strong> không?
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setStatusUser(null)}
            disabled={statusLoading}
          >
            Hủy
          </Button>

          <Button
            variant={statusUser?.active ? "danger" : "success"}
            onClick={handleStatusChange}
            disabled={statusLoading}
          >
            {statusLoading ? "Đang xử lý..." : "Xác nhận"}
          </Button>
        </Modal.Footer>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminUsersPage;
