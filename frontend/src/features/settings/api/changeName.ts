import { api } from "../../../lib/apiClient";
import { useMutation } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { queryKeys } from "../../../lib/TanStackConfig/queryKeys";

export const useChangeName = ({ onSuccess }: { onSuccess?: () => void }) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeName,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
      onSuccess?.();
      toast.success("Name successfully updated.");
    },
  });
};

const changeName = async ({
  data,
}: {
  data: { newUserName: string };
}): Promise<void> => {
  await api.patch("/account/name", data);
};
