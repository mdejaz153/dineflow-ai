import {
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../../services/api";

function StaffManagement() {
  // ========================================
  // STAFF
  // ========================================

  const [staff, setStaff] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ========================================
  // FORM
  // ========================================

  const [formData, setFormData] =
    useState({
      name: "",
      email: "",
      phone: "",
      password: "",
      role: "",
      department: "",
      shift: "",
    });

  const [showPassword, setShowPassword] =
    useState(false);

  // ========================================
  // FILTERS
  // ========================================

  const [searchQuery, setSearchQuery] =
    useState("");

  const [roleFilter, setRoleFilter] =
    useState("ALL");

  // ========================================
  // FETCH STAFF
  // ========================================

  const fetchStaff = async () => {
    try {
      setError("");

      const response =
        await api.get(
          "/admin/staff"
        );

      setStaff(
        response.data.staff
      );
    } catch (error) {
      console.error(
        "Staff fetch error:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to load staff"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // ========================================
  // FORM CHANGE
  // ========================================

  const handleChange = (e) => {
    const { name, value } =
      e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========================================
  // CREATE EMPLOYEE
  // ========================================

  const handleSubmit =
    async (e) => {
      e.preventDefault();

      try {
        const response =
          await api.post(
            "/admin/staff",
            formData
          );

        const newStaff =
          response.data.staff;

        // Backend create response is
        // flattened. Convert it to the
        // structure returned by GET.
        const formattedStaff = {
          id: newStaff.employeeId,

          employeeCode:
            newStaff.employeeCode,

          department:
            newStaff.department,

          shift:
            newStaff.shift,

          user: {
            id: newStaff.id,
            name: newStaff.name,
            email: newStaff.email,
            phone: newStaff.phone,
            role: newStaff.role,
            status:
              newStaff.status,
          },
        };

        setStaff((prev) => [
          ...prev,
          formattedStaff,
        ]);

        setFormData({
          name: "",
          email: "",
          phone: "",
          password: "",
          role: "",
          department: "",
          shift: "",
        });

        alert(
          response.data.message
        );
      } catch (error) {
        console.error(
          "Create employee error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to create employee"
        );
      }
    };

  // ========================================
  // DEACTIVATE
  // ========================================

  const handleDeactivate =
    async (employeeId) => {
      try {
        const response =
          await api.patch(
            `/admin/staff/${employeeId}/deactivate`
          );

        setStaff((prev) =>
          prev.map((employee) =>
            employee.id ===
            employeeId
              ? {
                  ...employee,

                  user: {
                    ...employee.user,
                    status:
                      "INACTIVE",
                  },
                }
              : employee
          )
        );

        alert(
          response.data.message
        );
      } catch (error) {
        console.error(
          "Deactivate employee error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to deactivate employee"
        );
      }
    };

  // ========================================
  // REACTIVATE
  // ========================================

  const handleReactivate =
    async (employeeId) => {
      try {
        const response =
          await api.patch(
            `/admin/staff/${employeeId}/reactivate`
          );

        setStaff((prev) =>
          prev.map((employee) =>
            employee.id ===
            employeeId
              ? {
                  ...employee,

                  user: {
                    ...employee.user,
                    status:
                      "ACTIVE",
                  },
                }
              : employee
          )
        );

        alert(
          response.data.message
        );
      } catch (error) {
        console.error(
          "Reactivate employee error:",
          error
        );

        alert(
          error.response?.data
            ?.message ||
            "Failed to reactivate employee"
        );
      }
    };

  // ========================================
  // FILTER STAFF
  // ========================================

  const filteredStaff =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      return staff.filter(
        (employee) => {
          const matchesRole =
            roleFilter === "ALL" ||
            employee.user.role ===
              roleFilter;

          const matchesSearch =
            !query ||
            employee.user.name
              ?.toLowerCase()
              .includes(query) ||
            employee.user.email
              ?.toLowerCase()
              .includes(query) ||
            employee.employeeCode
              ?.toLowerCase()
              .includes(query) ||
            employee.department
              ?.toLowerCase()
              .includes(query);

          return (
            matchesRole &&
            matchesSearch
          );
        }
      );
    }, [
      staff,
      searchQuery,
      roleFilter,
    ]);

  const activeStaff =
    staff.filter(
      (employee) =>
        employee.user.status ===
        "ACTIVE"
    ).length;

  // ========================================
  // ROLE LABEL
  // ========================================

  const formatRole = (role) => {
    if (role === "INVENTORY_STAFF") {
      return "Inventory Staff";
    }

    if (role === "CHEF") {
      return "Chef";
    }

    if (role === "WAITER") {
      return "Waiter";
    }

    return role;
  };

  // ========================================
  // UI
  // ========================================

  return (
    <section className="manager-module staff-management">
      {/* HEADER */}

      <div className="manager-section-heading">
        <div>
          <span>
            PEOPLE & ACCESS
          </span>

          <h2>
            Staff management
          </h2>

          <p>
            Create employee accounts,
            assign restaurant roles and
            control staff access.
          </p>
        </div>

        <div className="module-stat">
          <strong>
            {activeStaff}
          </strong>

          <span>
            active staff
          </span>
        </div>
      </div>

      {/* =====================================
          STAFF SUMMARY
      ====================================== */}

      <div className="staff-summary-grid">
        <article>
          <span>
            TOTAL STAFF
          </span>

          <strong>
            {staff.length}
          </strong>
        </article>

        <article>
          <span>
            ACTIVE
          </span>

          <strong>
            {activeStaff}
          </strong>
        </article>

        <article>
          <span>
            CHEFS
          </span>

          <strong>
            {
              staff.filter(
                (employee) =>
                  employee.user
                    .role === "CHEF"
              ).length
            }
          </strong>
        </article>

        <article>
          <span>
            SERVICE
          </span>

          <strong>
            {
              staff.filter(
                (employee) =>
                  employee.user
                    .role ===
                  "WAITER"
              ).length
            }
          </strong>
        </article>

        <article>
          <span>
            INVENTORY
          </span>

          <strong>
            {
              staff.filter(
                (employee) =>
                  employee.user
                    .role ===
                  "INVENTORY_STAFF"
              ).length
            }
          </strong>
        </article>
      </div>

      {/* =====================================
          CREATE EMPLOYEE
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              NEW EMPLOYEE
            </span>

            <h3>
              Add staff member
            </h3>
          </div>

          <small>
            Role-based access
          </small>
        </div>

        <form
          className="staff-create-form"
          onSubmit={handleSubmit}
        >
          <div className="manager-form-field">
            <label>
              Full name
            </label>

            <input
              type="text"
              name="name"
              placeholder="Employee name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="manager-form-field">
            <label>
              Email
            </label>

            <input
              type="email"
              name="email"
              placeholder="employee@dineflow.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="manager-form-field">
            <label>
              Phone
            </label>

            <input
              type="text"
              name="phone"
              placeholder="Phone number"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="manager-form-field">
            <label>
              Temporary password
            </label>

            <div className="manager-password-field">
              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                name="password"
                placeholder="Temporary password"
                value={
                  formData.password
                }
                onChange={handleChange}
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    (current) =>
                      !current
                  )
                }
              >
                {showPassword
                  ? "Hide"
                  : "Show"}
              </button>
            </div>
          </div>

          <div className="manager-form-field">
            <label>
              Role
            </label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">
                Select role
              </option>

              <option value="CHEF">
                Chef
              </option>

              <option value="WAITER">
                Waiter
              </option>

              <option value="INVENTORY_STAFF">
                Inventory Staff
              </option>
            </select>
          </div>

          <div className="manager-form-field">
            <label>
              Department
            </label>

            <input
              type="text"
              name="department"
              placeholder="e.g. Kitchen"
              value={
                formData.department
              }
              onChange={handleChange}
            />
          </div>

          <div className="manager-form-field">
            <label>
              Shift
            </label>

            <select
              name="shift"
              value={formData.shift}
              onChange={handleChange}
            >
              <option value="">
                Select shift
              </option>

              <option value="Morning">
                Morning
              </option>

              <option value="Evening">
                Evening
              </option>

              <option value="Night">
                Night
              </option>
            </select>
          </div>

          <div className="staff-form-submit">
            <div>
              <span>
                EMPLOYEE ACCOUNT
              </span>

              <p>
                Login access will be
                controlled by the selected
                role.
              </p>
            </div>

            <button
              type="submit"
              className="manager-primary-action"
            >
              Add employee
            </button>
          </div>
        </form>
      </div>

      {/* =====================================
          STAFF DIRECTORY
      ====================================== */}

      <div className="manager-panel">
        <div className="manager-panel-head">
          <div>
            <span>
              DIRECTORY
            </span>

            <h3>
              Staff members
            </h3>
          </div>

          <small>
            {staff.length} total
          </small>
        </div>

        <div className="staff-toolbar">
          <div className="manager-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search staff..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(
                  e.target.value
                )
              }
            />
          </div>

          <div className="staff-role-filter">
            {[
              ["ALL", "All"],
              ["CHEF", "Chef"],
              ["WAITER", "Waiter"],
              [
                "INVENTORY_STAFF",
                "Inventory",
              ],
            ].map(
              ([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={
                    roleFilter === value
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setRoleFilter(value)
                  }
                >
                  {label}
                </button>
              )
            )}
          </div>
        </div>

        {loading && (
          <div className="manager-empty-state">
            Loading staff...
          </div>
        )}

        {error && (
          <div className="manager-error-inline">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          filteredStaff.length ===
            0 && (
            <div className="manager-empty-state">
              No matching staff
              members found.
            </div>
          )}

        {!loading &&
          !error &&
          filteredStaff.length >
            0 && (
            <div className="manager-table-wrap">
              <table className="manager-table staff-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Code</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Shift</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {filteredStaff.map(
                    (employee) => (
                      <tr
                        key={
                          employee.id
                        }
                      >
                        <td>
                          <div className="staff-person">
                            <div className="staff-avatar">
                              {employee.user.name
                                ?.charAt(0)
                                ?.toUpperCase()}
                            </div>

                            <span>
                              <strong>
                                {
                                  employee
                                    .user
                                    .name
                                }
                              </strong>

                              <small>
                                {
                                  employee
                                    .user
                                    .email
                                }
                              </small>
                            </span>
                          </div>
                        </td>

                        <td>
                          <span className="employee-code">
                            {
                              employee.employeeCode
                            }
                          </span>
                        </td>

                        <td>
                          {formatRole(
                            employee.user
                              .role
                          )}
                        </td>

                        <td>
                          {employee.department ||
                            "—"}
                        </td>

                        <td>
                          {employee.shift ||
                            "—"}
                        </td>

                        <td>
                          <span
                            className={`manager-status ${
                              employee.user
                                .status ===
                              "ACTIVE"
                                ? "success"
                                : "neutral"
                            }`}
                          >
                            {
                              employee
                                .user
                                .status
                            }
                          </span>
                        </td>

                        <td>
                          {employee.user
                            .status ===
                          "ACTIVE" ? (
                            <button
                              type="button"
                              className="manager-danger-action"
                              onClick={() =>
                                handleDeactivate(
                                  employee.id
                                )
                              }
                            >
                              Deactivate
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="manager-table-action"
                              onClick={() =>
                                handleReactivate(
                                  employee.id
                                )
                              }
                            >
                              Reactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
      </div>
    </section>
  );
}

export default StaffManagement;