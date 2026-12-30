import type { Dispatch, SetStateAction } from "react";
import { useAddSubscription } from "../api/addSubscription";
import { usePreferences } from "../../settings/api/GetPreferences";
import SubscriptionForm from "./SubscriptionForm";

const AddSubscriptionForm = ({
  setIsOpen,
}: {
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const closeForm = () => setIsOpen(false);
  const addSubscriptionMutation = useAddSubscription({ onSuccess: closeForm });
  const userPreferences = usePreferences();

  if (userPreferences.isLoading) return null;

  return (
    <SubscriptionForm
      heading="Add Subscription"
      submitLabel="Add subscription"
      pendingLabel="Adding..."
      isPending={addSubscriptionMutation.isPending}
      defaultValues={{
        price: 0,
        title: "",
        showImage: true,
        billingCycle: "monthly",
        category: "Other",
        currency: userPreferences.data?.currency,
        isFreeTrial: false,
        nextBillingDate: "",
      }}
      onSubmit={(values) => addSubscriptionMutation.mutate(values)}
      onClose={closeForm}
    />
  );
};

export default AddSubscriptionForm;
