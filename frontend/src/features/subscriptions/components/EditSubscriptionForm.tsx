import type { Subscription } from "../../../types/api";
import { useUpdateSubscription } from "../api/updateSubscription";
import SubscriptionForm from "./SubscriptionForm";

const EditSubscriptionForm = ({
  subscription,
  onClose,
}: {
  subscription: Subscription;
  onClose: () => void;
}) => {
  const editSubscriptionMutation = useUpdateSubscription({
    onSuccess: onClose,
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
      onClose={onClose}
    />
  );
};

export default EditSubscriptionForm;
