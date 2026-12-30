import { api } from "../../../lib/apiClient";
import { useMutation } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export const useDeleteAccount = ({ onSuccess }: { onSuccess?: () => void }) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      queryClient.clear();
      onSuccess?.();
      toast.success("Account successfully deleted.");
    },
  });
};

const deleteAccount = async (): Promise<void> => {
  await api.delete("/account");
};
