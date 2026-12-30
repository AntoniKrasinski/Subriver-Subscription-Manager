import type { Dispatch, SetStateAction } from "react";
import type { Subscription } from "../../../types/api";
import { useUpdateSubscription } from "../api/updateSubscription";
import SubscriptionForm from "./SubscriptionForm";

const EditSubscriptionForm = ({
  subscription,
  setIsOpen,
}: {
  subscription: Subscription;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const closeForm = () => setIsOpen(false);
  const editSubscriptionMutation = useUpdateSubscription({
    onSuccess: closeForm,
  });

  return (
    <SubscriptionForm
      heading="Edit Subscription"
      submitLabel="Save changes"
      pendingLabel="Saving..."
      isPending={editSubscriptionMutation.isPending}
      defaultValues={{
        price: subscription.price,
        title: subscription.title,
        showImage: subscription.showImage,
        billingCycle: subscription.billingCycle,
        customBillingInterval: subscription.customBillingInterval ?? undefined,
        customBillingIntervalUnit:
          subscription.customBillingIntervalUnit ?? undefined,
        category: subscription.category,
        currency: subscription.currency,
        isFreeTrial: subscription.isFreeTrial,
        nextBillingDate: subscription.nextBillingDate.slice(0, 10),
      }}
      onSubmit={(data) =>
        editSubscriptionMutation.mutate({
          subscriptionId: subscription.id,
          data,
        })
      }
      onClose={closeForm}
    />
  );
};

export default EditSubscriptionForm;
