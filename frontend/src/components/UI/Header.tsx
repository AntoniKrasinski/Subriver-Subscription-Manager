import NotificationBellIcon from "../../features/notifications/components/ui/NotificationBellIcon";
import { useUser } from "../../lib/auth";

const Header = () => {
  const user = useUser();

  return (
    <header className="w-full border-b border-border bg-surface px-4 py-3 sm:px-6 md:px-8">
      <div className="flex justify-end items-center gap-4">
        <NotificationBellIcon />
        <div className="rounded-full w-11 h-11 border border-blue-300 bg-blue-400 flex justify-center items-center font-semibold">
          {user.data?.name[0].toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default Header;
