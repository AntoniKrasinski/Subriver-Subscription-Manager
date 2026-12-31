import { Bell } from "lucide-react";

interface NotificationItemProps {
  message: string;
  isRead: boolean;
  fn?: () => void;
}

const NotificationItem = ({ message, isRead, fn }: NotificationItemProps) => {
  return (
    <button
      onClick={fn}
      type="button"
      className={`-mx-4 flex w-[calc(100%+2rem)] items-center gap-3 border-t border-border px-4 py-3 text-left last:-mb-4 ${isRead ? "" : "bg-primary-soft/50 font-medium"} ${fn ? "cursor-pointer" : ""}`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
        <Bell size={16} />
      </span>
      <span className="min-w-0 text-sm wrap-break-word text-text">
        {message}
      </span>
    </button>
  );
};

export default NotificationItem;
