import NotificationBellIcon from "../../features/notifications/components/ui/NotificationBellIcon";
import UserIcon from "./UserIcon";

const Header = () => {
  return (
    <header className="w-full border-b border-border bg-surface px-4 py-3 sm:px-6 md:px-8">
      <div className="flex justify-end items-center gap-4">
        <NotificationBellIcon />
        <UserIcon />
      </div>
    </header>
  );
};

export default Header;
