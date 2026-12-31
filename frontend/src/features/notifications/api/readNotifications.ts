import { api } from "../../../lib/apiClient";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../../lib/TanStackConfig/queryKeys";

export const useReadNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: readNotifications,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
};

const readNotifications = async () => {
  return await api.patch("/notifications/read-all");
};
