
import { useState } from "react";
import ModalLayout from "../../../components/layouts/ModalLayout";
import { useChangeName } from "../api/changeName";

const ChangeNameModal = ({
  closeModal,
}: {
  closeModal: () => void;
}) => {
  const [newName, setNewName] = useState<string>("");

  const changeNameMutation = useChangeName({
    onSuccess: () => {
      closeModal();
    },
  });

  return (
    <ModalLayout onClick={closeModal}>
      <div className="w-full min-w-0">
        <h2>Change your name</h2>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-end">
          <div className="w-full min-w-0 space-y-2 sm:flex-1">
            <label className="text-sm font-medium">
              New name
            </label>

            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter your new name"
              maxLength={50}
              className="w-full min-w-0 rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div className="flex w-full gap-2 sm:w-auto">
            <button
              className="cancelButton flex-1 sm:flex-none"
              onClick={closeModal}
            >
              Cancel
            </button>

            <button
              className="bigButton flex-1 sm:flex-none"
              onClick={() =>
                changeNameMutation.mutate({
                  data: { newUserName: newName },
                })
              }
              disabled={!newName.trim() || changeNameMutation.isPending}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    </ModalLayout>
  );
};

export default ChangeNameModal;
