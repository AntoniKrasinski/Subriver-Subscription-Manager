import { X } from "lucide-react";
import NotificationItem from "./NotificationItem";
import { useNavigate } from "react-router";
import { useGetNotifications } from "../../api/getNotifications";
import { useReadNotifications } from "../../api/readNotifications";

const NotificationsList = ({ closeFn }: { closeFn: () => void }) => {
  const navigate = useNavigate();
  const { data: notifications, isLoading, isError } = useGetNotifications();
  const readNotificationsMutation = useReadNotifications();

  const handleClose = () => {
    if (notifications?.some((notification) => !notification.isRead)) {
      readNotificationsMutation.mutate();
    }
    closeFn();
  };

  if (isLoading) {
    return <></>;
  }

  return (
    <>
      <div onClick={handleClose} className="fixed inset-0 z-40" />
      <div className="absolute top-full -right-15 z-40 mt-2 max-h-[60dvh] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-border bg-surface p-4 text-left text-sm text-text-muted shadow-xl sm:right-0">
        <div className="flex items-start justify-between">
          <h2>Notifications</h2>
          <button
            onClick={handleClose}
            type="button"
            aria-label="Close notifications"
            className="cursor-pointer p-1 hover:text-text"
          >
            <X size={18} />
          </button>
        </div>
        {isError
          ? "Could not load notifications."
          : notifications?.length
            ? notifications.map((notification) => (
                <NotificationItem
                  message={notification.message}
                  isRead={notification.isRead}
                  fn={() => {
                    handleClose();
                    if (notification.link) navigate(notification.link);
                  }}
                  key={notification.id}
                />
              ))
            : "You don't have any notifications."}
      </div>
    </>
  );
};

export default NotificationsList;
