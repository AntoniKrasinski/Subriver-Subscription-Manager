import { useState } from "react";
import UserMenu from "./UserMenu";
import { useUser } from "../../lib/auth";

const UserIcon = () => {
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
  const { data: user } = useUser();

  return (
    <div className="relative">
      <button
        onClick={() => setShowUserMenu(!showUserMenu)}
        type="button"
        aria-label="Account menu"
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-blue-300 bg-blue-400 font-semibold"
      >
        {user?.name[0].toUpperCase()}
      </button>
      {showUserMenu && <UserMenu closeFn={() => setShowUserMenu(false)} />}
    </div>
  );
};

export default UserIcon;
