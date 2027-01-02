import { LogOut } from "lucide-react";
import { useNavigate } from "react-router";
import DropdownLayout from "../layouts/DropdownLayout";
import { useLogout, useUser } from "../../lib/auth";

const UserMenu = ({ closeFn }: { closeFn: () => void }) => {
  const navigate = useNavigate();
  const { data: user } = useUser();
  const logoutMutation = useLogout({ onSuccess: () => navigate("/login") });

  return (
    <DropdownLayout onClick={closeFn} className="right-0 w-72">
      <div className="flex items-center gap-3 p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-blue-300 bg-blue-400 text-base font-semibold text-text">
          {user?.name[0].toUpperCase()}
        </div>
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-base font-semibold text-text">
            {user?.name}
          </span>
          <span className="truncate">{user?.email}</span>
        </div>
      </div>
      <div className="border-t border-border p-2">
        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 font-medium hover:bg-primary-soft hover:text-primary-strong"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </DropdownLayout>
  );
};

export default UserMenu;
