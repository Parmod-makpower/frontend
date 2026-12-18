

import { useState, useMemo } from "react";

import {
  createSSUser,
  updateSSUser,
  useCachedSSUsers,
} from "../../auth/useSS";

import toast from "react-hot-toast";
import { useNavigate, useLocation } from "react-router-dom";
import { FaSave, FaUserPlus } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import MobilePageHeader from "../../components/MobilePageHeader";
import BackButton from "../../Layout/BackButton";
import { useQueryClient } from "@tanstack/react-query";
import Select from "react-select";

// =====================================
// ERROR MESSAGE - OUTSIDE MAIN COMPONENT
// =====================================
const OFFICE_ROLES = ["EMP", "AC", "DIS", "PUR", "RW", "REJ"];
const ErrorMessage = ({ errors, field }) =>
  errors[field] ? (
    <p className="mt-1 text-[11px] font-medium text-red-500">
      {errors[field][0]}
    </p>
  ) : null;

// =====================================
// INPUT FIELD - OUTSIDE MAIN COMPONENT
// =====================================

const InputField = ({
  label,
  name,
  value,
  placeholder,
  type = "text",
  errors,
  onChange,
}) => (
  <div className="min-w-0">
    <label className="mb-1.5 block text-[12px] font-semibold text-slate-600">
      {label}
    </label>

    <input
      type={type}
      name={name}
      value={value || ""}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={type === "password" ? "new-password" : "off"}
      className="
        h-[38px] w-full border border-slate-400 rounded
        bg-white px-3 text-[13px] text-slate-700
        outline-none placeholder:text-slate-400
        focus:border-blue-500 focus:ring-1
        focus:ring-blue-100 transition-colors
      "
    />

    <ErrorMessage errors={errors} field={name} />
  </div>
);

// =====================================
// SELECT FIELD - OUTSIDE MAIN COMPONENT
// =====================================

const SelectField = ({
  label,
  options,
  value,
  onChange,
  placeholder,
  error,
  disabled = false,
  isClearable = false,
  styles,
}) => (
  <div className="min-w-0">
    <label className="mb-1.5 block text-[12px] font-semibold text-slate-600">
      {label}
    </label>

    <Select
      options={options}
      value={options.find((option) => option.value === value) || null}
      onChange={onChange}
      placeholder={placeholder}
      isDisabled={disabled}
      isClearable={isClearable}
      styles={styles}
      menuPortalTarget={document.body}
    />

    {error && (
      <p className="mt-1 text-[11px] font-medium text-red-500">
        {error[0]}
      </p>
    )}
  </div>
);

// =====================================
// MAIN COMPONENT
// =====================================

export default function AddNewUser() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const location = useLocation();
  const editData = location.state?.editData || null;
  const queryClient = useQueryClient();

  const { data: allUsers = [] } = useCachedSSUsers();

  // =====================================
  // USER OPTIONS
  // =====================================

  const crmOptions = useMemo(
    () =>
      allUsers
        .filter((u) => u.role === "CRM")
        .map((crm) => ({
          value: crm.id,
          label: `${crm.name} (${crm.mobile})`,
        })),
    [allUsers]
  );

  const ssOptions = useMemo(
    () =>
      allUsers
        .filter((u) => u.role === "SS")
        .map((ss) => ({
          value: ss.id,
          label: ss.party_name || ss.name,
        })),
    [allUsers]
  );

  // =====================================
  // ROLE OPTIONS
  // =====================================

 const roleOptions = useMemo(
  () => [
    ...(user?.role === "ADMIN"
      ? [
          { value: "CRM", label: "CRM" },
          { value: "SS", label: "Super Stockist" },
          { value: "EMP", label: "Office Employee" },

          // ADMIN ONLY ROLES
          { value: "AC", label: "Account" },
          { value: "DIS", label: "Dispatch" },
          { value: "PUR", label: "Purchase" },
          { value: "RW", label: "Rework" },
          { value: "REJ", label: "Rejection" },
        ]
      : user?.role === "CRM"
      ? [{ value: "EMP", label: "Office Employee" }]
      : []),

    { value: "ASM", label: "ASM" },
    { value: "DS", label: "Distributor" },
    { value: "DLR", label: "Dealer" },
  ],
  [user?.role]
);

  // =====================================
  // FORM STATE
  // =====================================

  const [form, setForm] = useState(
    editData || {
      id: null,
      role: "",
      crm: "",
      ss: "",
      name: "",
      mobile: "",
      password: "",
      party_name: "",
    }
  );

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // =====================================
  // FIELD CONDITIONS
  // =====================================

  const showCRMField =
  user?.role === "ADMIN" &&
  ["SS", "ASM", "DS", "DLR"].includes(form.role);

const showSSField = ["DS", "DLR"].includes(form.role);

const showPartyField = [
  "SS",
  "DS",
  "DLR",
].includes(form.role);

const showPasswordField = !form.id;

const isOfficeRole = OFFICE_ROLES.includes(form.role);

  // =====================================
  // COMMON STYLES
  // =====================================

  const inputClass = `
    w-full h-[38px]
    border border-slate-400 rounded
    bg-white px-3
    text-[13px] text-slate-700
    outline-none
    placeholder:text-slate-400
    focus:border-blue-500
    focus:ring-1 focus:ring-blue-100
    transition-colors
  `;

  const labelClass =
    "mb-1.5 block text-[12px] font-semibold text-slate-600 ";

  // =====================================
  // HANDLE CHANGE
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // =====================================
  // EMPTY CHECK
  // =====================================

  const isEmpty = (value) => {
    if (value === null || value === undefined) return true;
    if (typeof value === "string") return value.trim() === "";
    return value === "";
  };

  // =====================================
  // API ERROR FORMAT
  // =====================================

  const extractErrors = (err) => {
    const response = err.response?.data;

    if (!response) {
      return {
        non_field_errors: ["Something went wrong"],
      };
    }

    const formatted = {};

    for (let key in response) {
      formatted[key] = Array.isArray(response[key])
        ? response[key]
        : [String(response[key])];
    }

    return formatted;
  };

  // =====================================
  // SUBMIT
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({});

    const requiredFields = ["role", "mobile"];

    if (isOfficeRole) {
  requiredFields.push("party_name");
} else {
  requiredFields.push("name");
}

    if (showCRMField) {
      requiredFields.push("crm");
    }

    if (showSSField) {
      requiredFields.push("ss");
    }

    if (showPartyField) {
  requiredFields.push("party_name");
}

    const newErrors = {};

    requiredFields.forEach((field) => {
      if (isEmpty(form[field])) {
        newErrors[field] = ["This field is required"];
      }
    });

    if (!form.id && isEmpty(form.password)) {
      newErrors.password = ["Password is required"];
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const payload = { ...form };

      // REMOVE EMPTY PASSWORD

      if (!payload.password?.trim()) {
        delete payload.password;
      }

      // EMP ROLE

      if (isOfficeRole) {
  payload.name = form.party_name.trim();
  payload.party_name = form.party_name.trim();
  payload.crm = null;
  payload.ss = null;
}

      // CRM ROLE

      if (form.role === "CRM") {
        payload.party_name = "";
        payload.crm = null;
        payload.ss = null;
      }

      // SS ROLE

      if (form.role === "SS") {
        payload.ss = null;
      }

      // NON ADMIN

      if (
        ["ASM", "DS", "DLR"].includes(form.role) &&
        user?.role !== "ADMIN"
      ) {
        delete payload.crm;
      }

      // CREATE / UPDATE

      if (form.id) {
        await updateSSUser(form.id, payload);
        toast.success("User updated successfully");
      } else {
        await createSSUser(payload);
        toast.success("User created successfully");
      }

      queryClient.invalidateQueries({
        queryKey: ["ss-users"],
      });

      navigate("/all-users/list");
    } catch (err) {
      setErrors(extractErrors(err));
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // REACT SELECT STYLES
  // =====================================

  const customSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      minHeight: "38px",
      height: "38px",
      borderRadius: "2px",
      borderColor: state.isFocused ? "#3b82f6" : "#92989f",
      boxShadow: state.isFocused
        ? "0 0 0 1px rgba(59,130,246,0.12)"
        : "none",
      fontSize: "13px",
      backgroundColor: "#fff",
      cursor: "pointer",
      "&:hover": {
        borderColor: "#3d4148",
      },
    }),

    valueContainer: (provided) => ({
      ...provided,
      padding: "0 10px",
    }),

    input: (provided) => ({
      ...provided,
      fontSize: "13px",
      margin: 0,
      padding: 0,
    }),

    singleValue: (provided) => ({
      ...provided,
      fontSize: "13px",
      color: "#334155",
    }),

    placeholder: (provided) => ({
      ...provided,
      fontSize: "13px",
      color: "#94a3b8",
    }),

    indicatorsContainer: (provided) => ({
      ...provided,
      height: "36px",
    }),

    option: (provided, state) => ({
      ...provided,
      fontSize: "13px",
      padding: "8px 10px",
      backgroundColor: state.isFocused ? "#eff6ff" : "#fff",
      color: "#334155",
      cursor: "pointer",
    }),

    menu: (provided) => ({
      ...provided,
      zIndex: 9999,
      fontSize: "13px",
      border: "1px solid #e2e8f0",
      borderRadius: "3px",
      boxShadow: "0 4px 12px rgba(15,23,42,0.08)",
      overflow: "hidden",
    }),

    menuPortal: (provided) => ({
      ...provided,
      zIndex: 9999,
    }),
  };

  // =====================================
  // UI
  // =====================================

  return (
    <div className="min-h-screen bg-slate-50 sm:p-3">

      {/* MOBILE HEADER */}

      <div className="sm:hidden">
        <MobilePageHeader
          title={form.id ? "Edit User" : "Add New User"}
        />
      </div>

      <div className="mx-auto  pt-[66px] sm:pt-0">

        {/* PAGE HEADER */}

        <div className="mb-3 flex min-h-[52px] items-center gap-2 border border-slate-400 rounded bg-white px-3 py-2">

          <div className="hidden sm:block">
            <BackButton fallback="/all-users/list" />
          </div>

          <div className="hidden h-6 w-6 shrink-0 items-center justify-center bg-blue-50 text-blue-600 sm:flex">
            <FaUserPlus size={13} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">

              <h1 className="text-[14px] font-bold text-slate-800">
                {form.id ? "Edit User" : "Create New User"}
              </h1>

              <span className="bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-blue-600">
                {form.id ? "EDIT" : "NEW"}
              </span>

            </div>

            <p className="hidden text-[10px] text-slate-600 sm:block">
              Manage system users and account details
            </p>
          </div>

          <div className="ml-auto hidden text-[10px] text-red-500 sm:block">
            * Required fields
          </div>

        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="border border-slate-400 rounded bg-white"
        >

          {/* FORM HEADER */}

          <div className="flex items-center justify-between border-b border-slate-400 rounded bg-slate-50 px-3 py-2.5">

            <div>
              <h2 className="text-[13px] font-bold text-slate-700">
                User Details
              </h2>

              <p className="text-[10px] text-slate-400">
                Enter the required account information
              </p>
            </div>

            <span className="text-[10px] text-slate-400 sm:hidden">
              * Required
            </span>

          </div>

          {/* FORM FIELDS */}

          <div className="p-3 sm:p-4">

            <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">

              {/* ROLE */}

              <div className="min-w-0">

                <label className={labelClass}>
                  Select Role
                </label>

                <Select
                  options={roleOptions}
                  value={
                    roleOptions.find(
                      (option) => option.value === form.role
                    ) || null
                  }
                  onChange={(selected) => {
                    const newRole = selected ? selected.value : "";

                    setForm((prev) => ({
                      ...prev,
                      role: newRole,
                    }));

                    setErrors((prev) => ({
                      ...prev,
                      role: "",
                    }));
                  }}
                  placeholder="Select role..."
                  isDisabled={!!form.id}
                  styles={customSelectStyles}
                  menuPortalTarget={document.body}
                />

                <ErrorMessage errors={errors} field="role" />

              </div>

              {/* CRM */}

              {showCRMField && (
                <SelectField
                  label="Select CRM"
                  options={crmOptions}
                  value={form.crm}
                  placeholder="Search CRM..."
                  isClearable
                  error={errors.crm}
                  styles={customSelectStyles}
                  onChange={(selected) => {
                    setForm((prev) => ({
                      ...prev,
                      crm: selected ? selected.value : "",
                    }));

                    setErrors((prev) => ({
                      ...prev,
                      crm: "",
                    }));
                  }}
                />
              )}

              {/* SUPER STOCKIST */}

              {showSSField && (
                <SelectField
                  label="Select Super Stockist"
                  options={ssOptions}
                  value={form.ss}
                  placeholder="Search Super Stockist..."
                  isClearable
                  error={errors.ss}
                  styles={customSelectStyles}
                  onChange={(selected) => {
                    setForm((prev) => ({
                      ...prev,
                      ss: selected ? selected.value : "",
                    }));

                    setErrors((prev) => ({
                      ...prev,
                      ss: "",
                    }));
                  }}
                />
              )}

              {/* OWNER NAME / EMP NAME */}

              {!isOfficeRole ? (
                <InputField
                  label="Owner Name"
                  name="name"
                  value={form.name}
                  placeholder="Enter owner name"
                  errors={errors}
                  onChange={handleChange}
                />
              ) : (
                <InputField
                  label="Party / Office Name"
                  name="party_name"
                  value={form.party_name}
                  placeholder="Enter party / office name"
                  errors={errors}
                  onChange={handleChange}
                />
              )}

              {/* MOBILE */}

              <InputField
                label="Mobile Number"
                name="mobile"
                value={form.mobile}
                placeholder="Enter mobile number"
                errors={errors}
                onChange={handleChange}
              />

              {/* PARTY NAME */}

              {showPartyField && form.role !== "EMP" && (
                <InputField
                  label="Party / Shop Name"
                  name="party_name"
                  value={form.party_name}
                  placeholder="Enter party name"
                  errors={errors}
                  onChange={handleChange}
                />
              )}

              {/* PASSWORD */}

              {showPasswordField && (
                <InputField
                  label="Password"
                  name="password"
                  value={form.password}
                  placeholder="Enter password"
                  type="password"
                  errors={errors}
                  onChange={handleChange}
                />
              )}

            </div>

            {/* ACTION BAR */}

            <div className="mt-5 flex flex-col-reverse gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:justify-end">

              <button
                type="submit"
                disabled={loading}
                className="
                  flex h-[39px] w-full items-center justify-center
                  gap-2 bg-blue-600 px-5
                  text-[13px] font-semibold text-white
                  transition-colors hover:bg-blue-700
                  active:bg-blue-800
                  disabled:cursor-not-allowed
                  disabled:opacity-60 rounded
                  sm:w-auto sm:min-w-[160px]
                "
              >
                <FaSave size={13} />

                {loading
                  ? "Saving..."
                  : form.id
                  ? "Update User"
                  : "Create User"}

              </button>

            </div>

          </div>
        </form>

      </div>
    </div>
  );
}
