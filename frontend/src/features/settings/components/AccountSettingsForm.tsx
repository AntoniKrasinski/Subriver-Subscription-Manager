import { useDeleteAccount } from "../api/deleteAccount";
import { useNavigate } from "react-router";
import { useConfirmModal } from "../../../hooks/useConfirmModal";
import { useUser } from "../../../lib/auth";
import { useState } from "react";
import ChangeNameModal from "./ChangeNameModal";

const AccountSettingsForm = () => {
  const navigate = useNavigate();
  const deleteAccountMutation = useDeleteAccount({
    onSuccess: () => {
      navigate("/register");
    },
  });
  const { confirmModal } = useConfirmModal();
  const user = useUser();
  const [showChangeNameModal, setShowChangeNameModal] =
    useState<boolean>(false);
  return (
    <>
      {showChangeNameModal && (
        <ChangeNameModal closeModal={() => setShowChangeNameModal(false)} />
      )}
      <div className="flex flex-col gap-8 rounded-xl border border-border bg-surface p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-5">
            <h2 className="text-lg font-semibold text-text">Account</h2>

            <div className="flex items-center justify-between gap-6">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="emailNotifications"
                  className="text-sm font-medium text-text"
                >
                  Change name
                </label>
              </div>

              <button
                className="softButton"
                onClick={() => setShowChangeNameModal(true)}
              >
                Edit
              </button>
            </div>

            <div className="flex items-center justify-between gap-6">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="emailNotifications"
                  className="text-sm font-medium text-text"
                >
                  Delete account
                </label>
              </div>

              <button
                className="dangerButton"
                onClick={() =>
                  confirmModal(
                    () => deleteAccountMutation.mutate(),
                    "Are you sure you want to delete your account?",
                    true,
                    user.data?.name,
                  )
                }
              >
                Delete
              </button>
            </div>
          </section>{" "}
        </div>
      </div>
    </>
  );
};

export default AccountSettingsForm;
