import { api } from "../../../lib/apiClient";
import { queryKeys } from "../../../lib/TanStackConfig/queryKeys";
import { useQuery } from "@tanstack/react-query";
import type { Notification } from "../../../types/api";

export const useGetNotifications = () => {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: getNotifications,
  });
};

const getNotifications = async (): Promise<Notification[]> => {
  const response = await api.get("/notifications");
  return response.data.data.notifications;
};
