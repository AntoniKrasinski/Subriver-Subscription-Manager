import { Bell } from "lucide-react";
import { useState } from "react";
import NotificationsList from "./NotificationsList";
import { useGetNotifications } from "../../api/getNotifications";

const NotificationBellIcon = () => {
  const [showNotificationList, setShowNotificationList] =
    useState<boolean>(false);
  const { data: notifications } = useGetNotifications();
  const hasUnread = notifications?.some((notification) => !notification.isRead);

  return (
    <div className="relative">
      <button
        onClick={() => setShowNotificationList(!showNotificationList)}
        type="button"
        aria-label={hasUnread ? "Notifications, new" : "Notifications"}
        className={`relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-text-muted`}
      >
        <Bell size={18} />
        {hasUnread && (
          <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full border-2 border-surface bg-danger" />
        )}
      </button>
      {showNotificationList && (
        <NotificationsList closeFn={() => setShowNotificationList(false)} />
      )}
    </div>
  );
};

export default NotificationBellIcon;
