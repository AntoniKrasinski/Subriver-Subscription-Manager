import NotificationItem from "./NotificationItem";
import DropdownLayout from "../../../../components/layouts/DropdownLayout";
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
    <DropdownLayout
      onClick={handleClose}
      className="-right-15 w-80 p-4 sm:right-0"
    >
      <div className="flex items-start">
        <h2>Notifications</h2>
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
    </DropdownLayout>
  );
};

export default NotificationsList;
