// // import { useState, useMemo, useEffect } from "react";
// // import {
// //   useCachedSSUsers,
// //   toggleSSStatus,
// //   updateSSUser,
// // } from "../../auth/useSS";
// // import UserTable from "../../components/UserTable";
// // import ChangePasswordModal from "../../components/ChangePasswordModal";
// // import { useNavigate } from "react-router-dom";
// // import toast from "react-hot-toast";
// // import MobilePageHeader from "../../components/MobilePageHeader";
// // import { useAuth } from "../../context/AuthContext";
// // import { updateStockLocation } from "../../auth/useSS";


// // const ROLE_OPTIONS = ["SS", "DS", "ASM", "CRM" ];
// // const ROLE_STORAGE_KEY = "users_selected_role";

// // export default function AllUsersList() {
// //   const [showModal, setShowModal] = useState(false);
// //   const [selectedUser, setSelectedUser] = useState(null);
// //   const [searchTerm, setSearchTerm] = useState("");

// //   const [selectedRole, setSelectedRole] = useState(() => {
// //     return localStorage.getItem(ROLE_STORAGE_KEY) || "SS";
// //   });

// //   const navigate = useNavigate();
// //   const { user } = useAuth();

// //   const {
// //     data: ssList = [],
// //     isLoading,
// //     error,
// //     refetch,
// //   } = useCachedSSUsers();

// //   useEffect(() => {
// //     localStorage.setItem(ROLE_STORAGE_KEY, selectedRole);
// //   }, [selectedRole]);

// //   // ✅ Search + Role Filter
// //  const filteredList = useMemo(() => {
// //   const term = searchTerm.toLowerCase();

// //   return ssList
// //     .filter((u) => {
// //       const roleMatch = u.role === selectedRole;

// //       const partyName = u.party_name?.toLowerCase() || "";
// //       const mobile = u.mobile?.toString() || "";
// //       const name = u.name?.toString() || "";
// //       const user_id = u.user_id?.toString() || "";

// //       const searchMatch =
// //         !term ||
// //         partyName.includes(term) ||
// //         mobile.includes(searchTerm) ||
// //         name.includes(searchTerm) ||
// //         user_id.includes(searchTerm);

// //       return roleMatch && searchMatch;
// //     })
// //     .sort((a, b) => {
// //       const nameA = a.party_name?.toLowerCase() || "";
// //       const nameB = b.party_name?.toLowerCase() || "";
// //       return nameA.localeCompare(nameB);
// //     });
// // }, [searchTerm, selectedRole, ssList]);


// //   const handleEdit = (user) => {
// //     navigate("/add-new-user", { state: { editData: user } });
// //   };

// //   const handleToggle = async (id, currentStatus) => {
// //     try {
// //       await toggleSSStatus(id, !currentStatus);
// //       toast.success(
// //         currentStatus ? "User deactivated" : "User activated"
// //       );
// //       refetch();
// //     } catch {
// //       toast.error("Failed to toggle status");
// //     }
// //   };

// //   const handleStockChange = async (id, newStock) => {
// //   try {
// //     await updateStockLocation(id, newStock);
// //     toast.success(
// //       `Stock changed to ${newStock === "DELHI" ? "Delhi" : "Mumbai"}`
// //     );
// //     refetch();
// //   } catch {
// //     toast.error("Failed to update stock");
// //   }
// // };



// //   if (isLoading) return <p className="p-4 text-sm">Loading users...</p>;
// //   if (error)
// //     return (
// //       <p className="p-4 text-sm text-red-500">
// //         Failed to load users
// //       </p>
// //     );

// //   return (
// //     <div className="p-3 sm:p-4">
// //       <MobilePageHeader title="Super Stockist" />

// //       {/* 🔍 Toolbar */}
// //       <div className="sm:pt-0 pt-[60px] mb-3">
// //         <div className="flex flex-col sm:flex-row sm:items-center gap-2">
// //           {/* Search */}
// //           <input
// //             type="text"
// //             placeholder="Search Party / Mobile"
// //             value={searchTerm}
// //             onChange={(e) => setSearchTerm(e.target.value)}
// //             className="border px-3 py-2 rounded text-sm w-full sm:w-1/2 focus:outline-none focus:ring-1 focus:ring-green-500"
// //           />

// //           {/* Role Select */}
// //           <select
// //             value={selectedRole}
// //             onChange={(e) => setSelectedRole(e.target.value)}
// //             className="border px-3 py-2 rounded text-sm bg-white cursor-pointer w-full sm:w-32"
// //           >
// //             {ROLE_OPTIONS.map((role) => (
// //               <option key={role} value={role}>
// //                 {role}
// //               </option>
// //             ))}
// //           </select>

// //           {/* Add Button */}
// //           <button
// //             onClick={() => navigate("/add-new-user")}
// //             className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm flex items-center justify-center w-full sm:w-auto"
// //           >
// //             + Add User
// //           </button>
          
// //         </div>
// //       </div>

// //       {/* Users Table */}
// //       <UserTable
// //         user={user}
// //         list={filteredList}
// //         onEdit={handleEdit}
// //         onToggleStatus={handleToggle}
// //         onChangePassword={(user) => {
// //           setSelectedUser(user);
// //           setShowModal(true);
// //         }}
// //          onChangeStock={handleStockChange}
// //       />

// //       {/* Change Password Modal */}
// //       <ChangePasswordModal
// //         isOpen={showModal}
// //         onClose={() => setShowModal(false)}
// //         onSave={async (newPass) => {
// //           try {
// //             await updateSSUser(selectedUser.id, {
// //               password: newPass,
// //             });
// //             toast.success("Password updated");
// //             setShowModal(false);
// //             refetch();
// //           } catch {
// //             toast.error("Password update failed");
// //           }
// //         }}
// //       />
// //     </div>
// //   );
// // }



// import { useState, useMemo, useEffect } from "react";
// import {
//   useCachedSSUsers,
//   toggleSSStatus,
//   updateSSUser,
//   updateStockLocation,
// } from "../../auth/useSS";

// import UserTable from "../../components/UserTable";
// import ChangePasswordModal from "../../components/ChangePasswordModal";

// import { useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";
// import MobilePageHeader from "../../components/MobilePageHeader";
// import BackButton from "../../Layout//BackButton";
// import { useAuth } from "../../context/AuthContext";

// import {
//   Users,
//   Search,
//   Plus,
//   RefreshCw,
//   UserCheck,
//   UserX,
// } from "lucide-react";

// const ROLE_OPTIONS = ["SS", "DS", "ASM", "CRM", "EMP"];
// const ROLE_STORAGE_KEY = "users_selected_role";

// export default function AllUsersList() {
//   const [showModal, setShowModal] = useState(false);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   const [selectedRole, setSelectedRole] = useState(
//     () => localStorage.getItem(ROLE_STORAGE_KEY) || "SS"
//   );

//   const navigate = useNavigate();
//   const { user } = useAuth();

//   const {
//     data: ssList = [],
//     isLoading,
//     error,
//     refetch,
//     isFetching,
//   } = useCachedSSUsers();

//   useEffect(() => {
//     localStorage.setItem(ROLE_STORAGE_KEY, selectedRole);
//   }, [selectedRole]);

//   const filteredList = useMemo(() => {
//     const term = searchTerm.trim().toLowerCase();

//     return ssList
//       .filter((u) => {
//         if (u.role !== selectedRole) return false;

//         const values = [
//           u.party_name,
//           u.mobile,
//           u.name,
//           u.user_id,
//         ].map((v) => v?.toString().toLowerCase() || "");

//         return !term || values.some((v) => v.includes(term));
//       })
//       .sort((a, b) =>
//         (a.party_name || "").localeCompare(b.party_name || "")
//       );
//   }, [searchTerm, selectedRole, ssList]);

//   const roleCount = useMemo(
//     () => ssList.filter((u) => u.role === selectedRole).length,
//     [ssList, selectedRole]
//   );

//   const activeCount = filteredList.filter((u) => u.is_active).length;
//   const inactiveCount = filteredList.length - activeCount;

//   const handleEdit = (selectedUser) => {
//     navigate("/add-new-user", {
//       state: { editData: selectedUser },
//     });
//   };

//   const handleToggle = async (id, currentStatus) => {
//     try {
//       await toggleSSStatus(id, !currentStatus);
//       toast.success(
//         currentStatus ? "User deactivated" : "User activated"
//       );
//       refetch();
//     } catch {
//       toast.error("Failed to update user status");
//     }
//   };

//   const handleStockChange = async (id, newStock) => {
//     try {
//       await updateStockLocation(id, newStock);
//       toast.success(
//         `Stock changed to ${
//           newStock === "DELHI" ? "Delhi" : "Mumbai"
//         }`
//       );
//       refetch();
//     } catch {
//       toast.error("Failed to update stock");
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="flex min-h-[300px] items-center justify-center bg-gray-100">
//         <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
//           <RefreshCw size={16} className="animate-spin text-blue-600" />
//           Loading users...
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="min-h-full bg-gray-100 p-4">
//         <div className="mx-auto max-w-[1600px] border border-red-200 bg-white p-8 text-center shadow-sm">
//           <UserX className="mx-auto mb-3 text-red-500" size={20} />

//           <p className="text-sm font-semibold text-slate-700">
//             Failed to load users
//           </p>

//           <button
//             onClick={() => refetch()}
//             className="mt-4 bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
//           >
//             Try Again
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-full bg-gray-100 px-3 pb-20 pt-3 sm:px-4 lg:px-5">

//       {/* MOBILE HEADER */}
//       <div className="sm:hidden">
//         <MobilePageHeader title="Users" />
//       </div>

//       {/* =================================================
//           SINGLE PAGE HEADER
//       ================================================= */}

//       <div className="mb-4 border border-slate-200 bg-white shadow-sm">

//         {/* TOP LINE */}

//         <div className="flex flex-wrap items-center gap-3 px-3 py-2.5 sm:px-4">

//           <div className="hidden md:block">
//             <BackButton fallback="/" />
//           </div>

//           <div className="hidden h-7 w-px bg-slate-200 md:block" />

//           {/* TITLE */}

//           <div className="flex min-w-0 items-center gap-2">

//             <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-blue-50 text-blue-600">
//               <Users size={17} />
//             </div>

//             <div className="min-w-0">

//               <div className="flex items-center gap-2">

//                 <h1 className="truncate text-sm font-bold text-slate-800 sm:text-base">
//                   User Management
//                 </h1>

//                 <span className="bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-600">
//                   {roleCount}
//                 </span>

//               </div>

//               <p className="hidden text-[10px] text-slate-400 sm:block">
//                 Manage users, access, status & stock
//               </p>

//             </div>

//           </div>

//           {/* QUICK STATS */}

//           <div className="ml-auto hidden items-center border-l border-slate-200 pl-3 lg:flex">

//             <div className="px-3 text-center">

//               <p className="text-[9px] uppercase tracking-wide text-slate-400">
//                 Total
//               </p>

//               <p className="text-sm font-bold text-slate-700">
//                 {filteredList.length}
//               </p>

//             </div>

//             <div className="border-l border-slate-200 px-3 text-center">

//               <p className="text-[9px] uppercase tracking-wide text-emerald-500">
//                 Active
//               </p>

//               <p className="text-sm font-bold text-emerald-600">
//                 {activeCount}
//               </p>

//             </div>

//             <div className="border-l border-slate-200 px-3 text-center">

//               <p className="text-[9px] uppercase tracking-wide text-red-400">
//                 Inactive
//               </p>

//               <p className="text-sm font-bold text-red-500">
//                 {inactiveCount}
//               </p>

//             </div>

//           </div>

//           {/* ADD */}

//           <button
//             type="button"
//             onClick={() => navigate("/add-new-user")}
//             className="
//               flex
//               items-center
//               gap-1.5
//               bg-blue-600
//               px-3
//               py-2
//               text-xs
//               font-semibold
//               text-white
//               transition
//               hover:bg-blue-700
//               active:scale-95
//             "
//           >
//             <Plus size={14} />

//             <span className="hidden sm:inline">
//               Add User
//             </span>

//             <span className="sm:hidden">
//               Add
//             </span>
//           </button>

//         </div>

//         {/* =================================================
//             SEARCH / FILTER ROW
//         ================================================= */}

//         <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2.5 sm:flex-row sm:items-center sm:px-4">

//           {/* SEARCH */}

//           <div className="relative min-w-0 flex-1">

//             <Search
//               size={14}
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
//             />

//             <input
//               type="text"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               placeholder="Search party, name, mobile or user ID..."
//               className="
//                 h-9
//                 w-full
//                 border
//                 border-slate-200
//                 bg-white
//                 pl-9
//                 pr-3
//                 text-xs
//                 text-slate-700
//                 outline-none
//                 placeholder:text-slate-400
//                 focus:border-blue-500
//               "
//             />

//           </div>

//           {/* ROLE */}

//           <div className="flex shrink-0 border border-slate-200 bg-white p-0.5">

//             {ROLE_OPTIONS.map((role) => (
//               <button
//                 key={role}
//                 type="button"
//                 onClick={() => setSelectedRole(role)}
//                 className={`
//                   px-3
//                   py-1.5
//                   text-[10px]
//                   font-bold
//                   transition
//                   sm:text-xs
//                   ${
//                     selectedRole === role
//                       ? "bg-blue-600 text-white"
//                       : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
//                   }
//                 `}
//               >
//                 {role}
//               </button>
//             ))}

//           </div>

//           {/* REFRESH */}

//           <button
//             type="button"
//             onClick={() => refetch()}
//             disabled={isFetching}
//             className="
//               flex
//               h-9
//               shrink-0
//               items-center
//               justify-center
//               gap-1.5
//               border
//               border-slate-200
//               bg-white
//               px-3
//               text-xs
//               font-semibold
//               text-slate-600
//               transition
//               hover:bg-slate-50
//               hover:text-blue-600
//               disabled:opacity-50
//             "
//           >
//             <RefreshCw
//               size={13}
//               className={isFetching ? "animate-spin" : ""}
//             />

//             <span className="hidden sm:inline">
//               Refresh
//             </span>
//           </button>

//         </div>

//       </div>

//       {/* MOBILE STATS */}

//       <div className="mb-3 grid grid-cols-3 gap-2 lg:hidden">

//         <div className="border border-slate-200 bg-white px-3 py-2 shadow-sm">

//           <div className="flex items-center justify-between">

//             <span className="text-[9px] font-bold uppercase text-slate-400">
//               Total
//             </span>

//             <Users size={13} className="text-slate-300" />

//           </div>

//           <p className="mt-1 text-base font-bold text-slate-800">
//             {filteredList.length}
//           </p>

//         </div>

//         <div className="border border-emerald-100 bg-emerald-50 px-3 py-2">

//           <div className="flex items-center justify-between">

//             <span className="text-[9px] font-bold uppercase text-emerald-500">
//               Active
//             </span>

//             <UserCheck size={13} className="text-emerald-400" />

//           </div>

//           <p className="mt-1 text-base font-bold text-emerald-600">
//             {activeCount}
//           </p>

//         </div>

//         <div className="border border-red-100 bg-red-50 px-3 py-2">

//           <div className="flex items-center justify-between">

//             <span className="text-[9px] font-bold uppercase text-red-400">
//               Inactive
//             </span>

//             <UserX size={13} className="text-red-300" />

//           </div>

//           <p className="mt-1 text-base font-bold text-red-500">
//             {inactiveCount}
//           </p>

//         </div>

//       </div>

//       {/* USERS */}

//       <div className="border border-slate-200 bg-white shadow-sm">

//         <UserTable
//           user={user}
//           list={filteredList}
//           onEdit={handleEdit}
//           onToggleStatus={handleToggle}
//           onChangePassword={(selected) => {
//             setSelectedUser(selected);
//             setShowModal(true);
//           }}
//           onChangeStock={handleStockChange}
//         />

//       </div>

//       {/* PASSWORD MODAL */}

//       <ChangePasswordModal
//         isOpen={showModal}
//         onClose={() => setShowModal(false)}
//         onSave={async (newPass) => {
//           try {
//             await updateSSUser(selectedUser.id, {
//               password: newPass,
//             });

//             toast.success("Password updated");
//             setShowModal(false);
//             refetch();
//           } catch {
//             toast.error("Password update failed");
//           }
//         }}
//       />

//     </div>
//   );
// }




import { useState, useMemo, useEffect, useCallback } from "react";

import {
  useCachedSSUsers,
  toggleSSStatus,
  updateSSUser,
  updateStockLocation,
} from "../../auth/useSS";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import MobilePageHeader from "../../components/MobilePageHeader";
import BackButton from "../../Layout/BackButton";
import { useAuth } from "../../context/AuthContext";

import {
  Users,
  Search,
  Plus,
  RefreshCw,
  UserCheck,
  UserX,
  Pencil,
  KeyRound,
  Power,
  Lock,
  X,
  Save,
  Warehouse,
  Phone,
  User,
  Building2,
  Hash,
  Calendar,
} from "lucide-react";

// ============================================
// CONSTANTS
// ============================================

const ROLE_OPTIONS = ["SS", "DS", "DLR", "ASM", "CRM", "EMP"];
const ROLE_STORAGE_KEY = "users_selected_role";

// ============================================
// COMMON BUTTON
// ============================================

function ActionButton({
  onClick,
  title,
  children,
  color = "blue",
  disabled = false,
}) {
  const colors = {
    blue: "bg-blue-600 hover:bg-blue-700",
    red: "bg-red-600 hover:bg-red-700",
    green: "bg-emerald-600 hover:bg-emerald-700",
    purple: "bg-purple-600 hover:bg-purple-700",
    yellow: "bg-amber-500 hover:bg-amber-600",
    gray: "bg-slate-600 hover:bg-slate-700",
  };

  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`
        inline-flex h-8 min-w-8 items-center justify-center
        gap-1.5 px-2 text-xs font-semibold text-white
        transition-colors disabled:cursor-not-allowed
        disabled:opacity-50 ${colors[color]}
      `}
    >
      {children}
    </button>
  );
}

// ============================================
// STATUS BADGE
// ============================================

function StatusBadge({ active }) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        px-2 py-1 text-[10px] font-bold
        ${
          active
            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border border-red-200 bg-red-50 text-red-600"
        }
      `}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

// ============================================
// PASSWORD MODAL
// ============================================

function ChangePasswordModal({ isOpen, user, onClose, onSave }) {
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNewPassword("");
      setSaving(false);
    }
  }, [isOpen, user?.id]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newPassword.trim()) {
      toast.error("Please enter a new password");
      return;
    }

    setSaving(true);

    try {
      const success = await onSave(newPassword);

      if (success) {
        setNewPassword("");
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="
        fixed inset-0 z-[100]
        flex items-center justify-center
        bg-slate-950/50 p-3
      "
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[380px] border border-slate-200 bg-white shadow-xl">

        {/* MODAL HEADER */}

        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center bg-purple-50 text-purple-600">
              <Lock size={16} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Change Password
              </h2>
              <p className="text-[10px] text-slate-400">
                Update user account password
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-1.5 text-slate-900 cursor-pointer transition hover:bg-slate-200 hover:text-slate-700 disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={17} />
          </button>

        </div>

        {/* MODAL BODY */}

        <form onSubmit={handleSubmit} className="p-4">

          {user && (
            <div className="mb-3 border border-slate-500 bg-slate-50 p-2.5 rounded">
              <p className="text-xs font-semibold text-slate-700">
                {user.name || user.party_name || "User"}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                ID: {user.user_id || user.id}
              </p>
            </div>
          )}

          <label className="mb-1.5 block text-xs font-semibold text-slate-600">
            New Password
          </label>

          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            autoComplete="new-password"
            disabled={saving}
            autoFocus
            className=" rounded
              h-10 w-full border border-slate-200
              bg-white px-3 text-sm text-slate-700
              outline-none placeholder:text-slate-400
              focus:border-blue-500 focus:ring-1
              focus:ring-blue-100
              disabled:bg-slate-50
            "
          />

          {/* MODAL ACTIONS */}

          <div className="mt-5 flex justify-end gap-2 border-t border-slate-500 pt-3">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="
                h-9 border border-slate-200 rounded
                bg-white px-4 text-xs font-semibold
                text-slate-600 hover:bg-slate-50
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !newPassword.trim()}
              className="
                flex h-9 items-center justify-center gap-2
                bg-blue-600 px-4 text-xs font-semibold rounded
                text-white hover:bg-blue-700 cursor-pointer
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              {saving ? (
                <RefreshCw size={13} className="animate-spin" />
              ) : (
                <Save size={13} />
              )}

              {saving ? "Saving..." : "Save Password"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

// ============================================
// USER ACTIONS
// ============================================

function UserActions({
  item,
  onEdit,
  onToggleStatus,
  onChangePassword,
  onChangeStock,
  user,
  updatingStatusId,
  updatingStockId,
}) {
  const canEdit = !(user?.role === "CRM" && item.role === "SS");

  return (
    <div className="flex items-center gap-2.5 ">

      <ActionButton
        color="purple"
        title="Change Password"
        onClick={() => onChangePassword(item)}
      >
        <KeyRound size={13} />
      </ActionButton>

      <ActionButton
        color={item.is_active ? "red" : "green"}
        title={item.is_active ? "Deactivate User" : "Activate User"}
        onClick={() => onToggleStatus(item.id, item.is_active)}
        disabled={updatingStatusId === item.id}
      >
        {updatingStatusId === item.id ? (
          <RefreshCw size={13} className="animate-spin" />
        ) : (
          <Power size={13} />
        )}
      </ActionButton>

      {canEdit && (
        <ActionButton
          color="yellow"
          title="Edit User"
          onClick={() => onEdit(item)}
        >
          <Pencil size={13} />
        </ActionButton>
      )}

    </div>
  );
}

// ============================================
// USER TABLE + MOBILE CARDS
// ============================================

function UserTable({
  user,
  list,
  onEdit,
  onToggleStatus,
  onChangePassword,
  onChangeStock,
  updatingStatusId,
  updatingStockId,
}) {
  const isAdmin = user?.role === "ADMIN";
  const canChangeStock = ["ADMIN", "CRM"].includes(user?.role);

  if (!list.length) {
    return (
      <div className="flex min-h-[220px] flex-col items-center justify-center px-4 py-10 text-center">

        <div className="mb-3 flex h-12 w-12 items-center justify-center bg-slate-100 text-slate-400">
          <Users size={22} />
        </div>

        <h3 className="text-sm font-bold text-slate-700">
          No users found
        </h3>

        <p className="mt-1 text-xs text-slate-400">
          No users match your current search or selected role.
        </p>

      </div>
    );
  }

  return (
    <div>

      {/* =====================================
          DESKTOP TABLE
      ===================================== */}

      <div className="hidden overflow-x-auto md:block">

        <table className="w-full min-w-[1050px] border-collapse text-xs text-slate-700">

          <thead className="sticky top-0 z-10 bg-slate-100 text-[11px] font-bold uppercase text-slate-600">

            <tr>
              <th className="border  px-3 py-3 text-center">#</th>
              <th className="border  px-3 py-3">User ID</th>

              {isAdmin && (
                <th className="border px-3 py-3">CRM</th>
              )}

              <th className="border px-3 py-3">Name</th>
              <th className="border px-3 py-3">Party Name</th>

              {isAdmin && (
                <th className="border px-3 py-3">Created By</th>
              )}

              <th className="border px-3 py-3">Mobile</th>
              <th className="border px-3 py-3 text-center">Status</th>
              <th className="border px-3 py-3 text-center">Warehouse</th>
              <th className="border px-3 py-3 text-center">Actions</th>
            </tr>

          </thead>

          <tbody className="divide-y divide-slate-100 text-center">

            {list.map((item, index) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-blue-50/40"
              >

                <td className="border border-slate-500 px-3 py-1.5 text-center text-slate-400">
                  {index + 1}
                </td>

                <td className="border border-slate-500 bg-slate-100 px-3 py-1.5 font-bold text-slate-700">
                  {item.user_id || "-"}
                </td>

                {isAdmin && (
                  <td className="border border-slate-500 px-3 py-1.5">
                    {item.crm_name || "-"}
                  </td>
                )}

                <td className="border border-slate-500 px-3 py-1.5 font-medium">
                  {item.name || "-"}
                </td>

                <td className="border border-slate-500 bg-amber-100 px-3 py-1.5 font-medium text-slate-700">
                  {item.party_name || "-"}
                </td>

                {isAdmin && (
                  <td className="border border-slate-500 px-3 py-1.5">
                    {item.created_by || "-"}
                  </td>
                )}

                <td className="border border-slate-500 px-3 py-1.5 tabular-nums">
                  {item.mobile || "-"}
                </td>

                <td className="border border-slate-500 px-3 py-1.5 text-center">
                  <StatusBadge active={item.is_active} />
                </td>

                <td className="border border-slate-500 px-3 py-1.5 text-center">

                  {canChangeStock ? (
                    <select
                      value={item.stock_location || "DELHI"}
                      disabled={updatingStockId === item.id}
                      onChange={(e) =>
                        onChangeStock(item.id, e.target.value)
                      }
                      className="
                        h-8 border rounded
                        bg-white px-2 text-xs
                        outline-none focus:border-blue-500
                        disabled:opacity-50
                      "
                    >
                      <option value="DELHI">Delhi</option>
                      <option value="MUMBAI">Mumbai</option>
                    </select>
                  ) : (
                    <span className="text-xs font-medium text-slate-600">
                      {item.stock_location || "-"}
                    </span>
                  )}

                  {updatingStockId === item.id && (
                    <RefreshCw
                      size={11}
                      className="ml-1 inline animate-spin text-blue-600"
                    />
                  )}

                </td>

                <td className="border border-slate-500 px-3 py-1.5">
                  <div className="flex justify-center ">
                    <UserActions
                      item={item}
                      user={user}
                      onEdit={onEdit}
                      onToggleStatus={onToggleStatus}
                      onChangePassword={onChangePassword}
                      updatingStatusId={updatingStatusId}
                      updatingStockId={updatingStockId}
                    />
                  </div>
                </td>

              </tr>
            ))}

          </tbody>

        </table>
      </div>

      {/* =====================================
          MOBILE USER CARDS
      ===================================== */}

      <div className="grid grid-cols-1 gap-2 p-2 md:hidden">

        {list.map((item, index) => (
          <div
            key={item.id}
            className="border border-slate-200 bg-white"
          >

            {/* CARD HEADER */}

            <div className="flex items-start justify-between gap-2 border-b border-slate-500 bg-slate-50 px-3 py-1.5">

              <div className="flex min-w-0 items-center gap-2">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-blue-50 text-blue-600">
                  <User size={15} />
                </div>

                <div className="min-w-0">

                  <p className="truncate text-xs font-bold text-slate-800">
                    {item.name || item.party_name || "User"}
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-400">
                    #{index + 1} · ID: {item.user_id || item.id}
                  </p>

                </div>

              </div>

              <StatusBadge active={item.is_active} />

            </div>

            {/* CARD DETAILS */}

            <div className="grid grid-cols-2 gap-x-3 gap-y-3 p-3">

              <div className="min-w-0">
                <p className="mb-1 flex items-center gap-1 text-[10px] text-slate-400">
                  <Building2 size={11} /> Party Name
                </p>
                <p className="break-words text-xs font-semibold text-slate-700">
                  {item.party_name || "-"}
                </p>
              </div>

              <div className="min-w-0">
                <p className="mb-1 flex items-center gap-1 text-[10px] text-slate-400">
                  <Phone size={11} /> Mobile
                </p>
                <p className="text-xs font-semibold text-slate-700">
                  {item.mobile || "-"}
                </p>
              </div>

              {isAdmin && (
                <div className="min-w-0">
                  <p className="mb-1 text-[10px] text-slate-400">
                    CRM
                  </p>
                  <p className="break-words text-xs font-medium text-slate-700">
                    {item.crm_name || "-"}
                  </p>
                </div>
              )}

              {isAdmin && (
                <div className="min-w-0">
                  <p className="mb-1 flex items-center gap-1 text-[10px] text-slate-400">
                    <User size={11} /> Created By
                  </p>
                  <p className="break-words text-xs font-medium text-slate-700">
                    {item.created_by || "-"}
                  </p>
                </div>
              )}

              <div className="col-span-2 flex items-center justify-between gap-2 border-t border-slate-500 pt-2">

                <div>
                  <p className="mb-1 flex items-center gap-1 text-[10px] text-slate-400">
                    <Warehouse size={11} /> Warehouse
                  </p>

                  {canChangeStock ? (
                    <select
                      value={item.stock_location || "DELHI"}
                      disabled={updatingStockId === item.id}
                      onChange={(e) =>
                        onChangeStock(item.id, e.target.value)
                      }
                      className="
                        h-8 border border-slate-200
                        bg-white px-2 text-xs
                        outline-none focus:border-blue-500
                        disabled:opacity-50
                      "
                    >
                      <option value="DELHI">Delhi</option>
                      <option value="MUMBAI">Mumbai</option>
                    </select>
                  ) : (
                    <p className="text-xs font-semibold text-slate-700">
                      {item.stock_location || "-"}
                    </p>
                  )}
                </div>

                <UserActions
                  item={item}
                  user={user}
                  onEdit={onEdit}
                  onToggleStatus={onToggleStatus}
                  onChangePassword={onChangePassword}
                  updatingStatusId={updatingStatusId}
                  updatingStockId={updatingStockId}
                />

              </div>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}

// ============================================
// MAIN PAGE
// ============================================

export default function AllUsersList() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedRole, setSelectedRole] = useState(() => {
    return localStorage.getItem(ROLE_STORAGE_KEY) || "SS";
  });

  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [updatingStockId, setUpdatingStockId] = useState(null);

  const {
    data: ssList = [],
    isLoading,
    error,
    refetch,
    isFetching,
  } = useCachedSSUsers();

  // ============================================
  // SAVE SELECTED ROLE
  // ============================================

  useEffect(() => {
    localStorage.setItem(ROLE_STORAGE_KEY, selectedRole);
  }, [selectedRole]);

  // ============================================
  // FILTER USERS
  // ============================================

  const filteredList = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return ssList
      .filter((item) => {
        if (item.role !== selectedRole) return false;

        if (!term) return true;

        const values = [
          item.party_name,
          item.mobile,
          item.name,
          item.user_id,
        ];

        return values.some((value) =>
          String(value ?? "").toLowerCase().includes(term)
        );
      })
      .sort((a, b) =>
        (a.party_name || a.name || "").localeCompare(
          b.party_name || b.name || ""
        )
      );
  }, [ssList, selectedRole, searchTerm]);

  // ============================================
  // COUNTS
  // ============================================

  const roleCount = useMemo(
    () => ssList.filter((item) => item.role === selectedRole).length,
    [ssList, selectedRole]
  );

  const activeCount = useMemo(
    () => filteredList.filter((item) => item.is_active).length,
    [filteredList]
  );

  const inactiveCount = filteredList.length - activeCount;

  // ============================================
  // EDIT USER
  // ============================================

  const handleEdit = useCallback(
    (selected) => {
      navigate("/add-new-user", {
        state: { editData: selected },
      });
    },
    [navigate]
  );

  // ============================================
  // TOGGLE STATUS
  // ============================================

  const handleToggle = async (id, currentStatus) => {
    if (updatingStatusId !== null) return;

    setUpdatingStatusId(id);

    try {
      await toggleSSStatus(id, !currentStatus);

      toast.success(
        currentStatus ? "User deactivated" : "User activated"
      );

      await refetch();
    } catch {
      toast.error("Failed to update user status");
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // ============================================
  // CHANGE STOCK LOCATION
  // ============================================

  const handleStockChange = async (id, newStock) => {
    if (updatingStockId !== null) return;

    setUpdatingStockId(id);

    try {
      await updateStockLocation(id, newStock);

      toast.success(
        `Stock changed to ${
          newStock === "DELHI" ? "Delhi" : "Mumbai"
        }`
      );

      await refetch();
    } catch {
      toast.error("Failed to update stock");
    } finally {
      setUpdatingStockId(null);
    }
  };

  // ============================================
  // PASSWORD MODAL
  // ============================================

  const handlePasswordSave = async (newPassword) => {
    if (!selectedUser?.id) {
      toast.error("Please select a user");
      return false;
    }

    try {
      await updateSSUser(selectedUser.id, {
        password: newPassword,
      });

      toast.success("Password updated successfully");

      await refetch();

      return true;
    } catch {
      toast.error("Password update failed");
      return false;
    }
  };

  const closePasswordModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  // ============================================
  // LOADING STATE
  // ============================================

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <RefreshCw size={16} className="animate-spin text-blue-600" />
          Loading users...
        </div>
      </div>
    );
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 p-3 sm:p-4">

        <div className="mx-auto flex min-h-[260px] max-w-7xl flex-col items-center justify-center border border-red-200 bg-white p-6 text-center">

          <div className="mb-3 flex h-11 w-11 items-center justify-center bg-red-50 text-red-500">
            <UserX size={21} />
          </div>

          <p className="text-sm font-bold text-slate-700">
            Failed to load users
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 flex h-9 items-center gap-2 bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw size={13} />
            Try Again
          </button>

        </div>
      </div>
    );
  }

  // ============================================
  // MAIN UI
  // ============================================

  return (
    <div className="min-h-screen bg-slate-50 px-2 pb-8 pt-3 sm:px-3 lg:px-4">

      {/* MOBILE HEADER */}

      <div className="sm:hidden">
        <MobilePageHeader title="Users" />
      </div>

      <div className="mx-auto max-w-[1600px] pt-[58px] sm:pt-0">

        {/* =====================================
            PAGE HEADER
        ===================================== */}

        <div className="mb-3 border border-slate-200 bg-white">

          <div className="flex flex-wrap items-center gap-3 px-3 py-1.5 sm:px-4">

            <div className="hidden md:block">
              <BackButton fallback="/" />
            </div>

            <div className="hidden h-6 w-px bg-slate-200 md:block" />

            <div className="flex min-w-0 items-center gap-2">

              <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-blue-50 text-blue-600">
                <Users size={17} />
              </div>

              <div className="min-w-0">

                <div className="flex items-center gap-2">

                  <h1 className="truncate text-sm font-bold text-slate-800 sm:text-base">
                    User Management
                  </h1>

                  <span className="bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-600">
                    {roleCount}
                  </span>

                </div>

                <p className="hidden text-[10px] text-slate-400 sm:block">
                  Manage users, access, status and stock
                </p>

              </div>

            </div>

            {/* DESKTOP STATS */}

            <div className="ml-auto hidden items-center border-l pl-3 lg:flex">

              <div className="px-3 text-center">
                <p className="text-[9px] uppercase tracking-wide text-slate-500">
                  Total
                </p>
                <p className="text-sm font-bold text-slate-700">
                  {filteredList.length}
                </p>
              </div>

              <div className="border-l px-3 text-center">
                <p className="text-[9px] uppercase tracking-wide text-emerald-600">
                  Active
                </p>
                <p className="text-sm font-bold text-emerald-600">
                  {activeCount}
                </p>
              </div>

              <div className="border-l px-3 text-center">
                <p className="text-[9px] uppercase tracking-wide text-red-500">
                  Inactive
                </p>
                <p className="text-sm font-bold text-red-500">
                  {inactiveCount}
                </p>
              </div>

            </div>

            {/* ADD USER */}

            <button
              type="button"
              onClick={() => navigate("/add-new-user")}
              className="
                ml-auto flex h-9 shrink-0 items-center rounded
                gap-1.5 bg-blue-600 px-3
                text-xs font-semibold text-white
                transition-colors hover:bg-blue-700
                active:bg-blue-800 lg:ml-2
              "
            >
              <Plus size={14} />
              <span className="hidden sm:inline">Add User</span>
              <span className="sm:hidden">Add</span>
            </button>

          </div>

          {/* =====================================
              SEARCH + ROLE FILTER + REFRESH
          ===================================== */}

          <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-3 py-1.5 sm:px-4 lg:flex-row lg:items-center">

            {/* SEARCH */}

            <div className="relative min-w-0 flex-1">

              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search party, name, mobile or user ID..."
                className="
                  h-9 w-full border border-slate-200
                  bg-white pl-9 pr-3 text-xs
                  text-slate-700 outline-none
                  placeholder:text-slate-400
                  focus:border-blue-500
                "
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}

            </div>

            {/* ROLE FILTER */}

            <div className="flex max-w-full shrink-0 gap-0.5 overflow-x-auto border border-slate-200 bg-white p-0.5">

              {ROLE_OPTIONS.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`
                    min-w-[42px] px-3 py-1.5
                    text-[10px] font-bold transition-colors
                    sm:text-xs
                    ${
                      selectedRole === role
                        ? "bg-blue-600 text-white"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    }
                  `}
                >
                  {role}
                </button>
              ))}

            </div>

            {/* REFRESH */}

            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="
                flex h-9 shrink-0 items-center cursor-pointer
                justify-center gap-1.5 border rounded
                border-slate-200 bg-white px-3
                text-xs font-semibold text-slate-600
                transition-colors hover:bg-blue-600
                hover:text-white 
              "
            >
              <RefreshCw
                size={13}
                className={isFetching ? "animate-spin" : ""}
              />
              <span>Refresh</span>
            </button>

          </div>

        </div>

        {/* =====================================
            MOBILE STATS
        ===================================== */}

        <div className="mb-3 grid grid-cols-3 gap-2 lg:hidden">

          <div className="border border-slate-200 bg-white px-3 py-2">

            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase text-slate-400">
                Total
              </span>
              <Users size={13} className="text-slate-300" />
            </div>

            <p className="mt-1 text-base font-bold text-slate-800">
              {filteredList.length}
            </p>

          </div>

          <div className="border border-emerald-100 bg-emerald-50 px-3 py-2">

            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase text-emerald-500">
                Active
              </span>
              <UserCheck size={13} className="text-emerald-400" />
            </div>

            <p className="mt-1 text-base font-bold text-emerald-600">
              {activeCount}
            </p>

          </div>

          <div className="border border-red-100 bg-red-50 px-3 py-2">

            <div className="flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase text-red-400">
                Inactive
              </span>
              <UserX size={13} className="text-red-300" />
            </div>

            <p className="mt-1 text-base font-bold text-red-500">
              {inactiveCount}
            </p>

          </div>

        </div>

        {/* =====================================
            USER LIST
        ===================================== */}

        <div className="border border-slate-200 bg-white">

          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-1.5">

            <div>
              <h2 className="text-xs font-bold text-slate-700">
                {selectedRole} Users
              </h2>

              <p className="text-[10px] text-slate-400">
                Showing {filteredList.length} of {roleCount} users
              </p>
            </div>

            {isFetching && (
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-blue-600">
                <RefreshCw size={11} className="animate-spin" />
                Updating...
              </span>
            )}

          </div>

          <UserTable
            user={user}
            list={filteredList}
            onEdit={handleEdit}
            onToggleStatus={handleToggle}
            onChangePassword={(selected) => {
              setSelectedUser(selected);
              setShowModal(true);
            }}
            onChangeStock={handleStockChange}
            updatingStatusId={updatingStatusId}
            updatingStockId={updatingStockId}
          />

        </div>

      </div>

      {/* =====================================
          PASSWORD MODAL
      ===================================== */}

      <ChangePasswordModal
        isOpen={showModal}
        user={selectedUser}
        onClose={closePasswordModal}
        onSave={handlePasswordSave}
      />

    </div>
  );
}
