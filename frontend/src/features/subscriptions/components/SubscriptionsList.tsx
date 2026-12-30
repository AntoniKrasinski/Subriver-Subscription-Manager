
import { useState } from "react";
import { useDeleteSubscription } from "../api/deleteSubscription";
import { useGetSortedSubscriptions } from "../api/getSortedSubscriptions";
import { useConfirmModal } from "../../../hooks/useConfirmModal";
import type { SortBy, SortOrder, Subscription } from "../../../types/api";

import MobileSubscriptionsList from "./MobileSubscriptionsList";
import DesktopSubscriptionsTable from "./DesktopSubscriptionsTable";
import EditSubscriptionForm from "./EditSubscriptionForm";

const SubscriptionsList = () => {
  const { confirmModal } = useConfirmModal();
  const deleteMutation = useDeleteSubscription();

  const [sortBy, setSortBy] = useState<SortBy>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [editedSubscription, setEditedSubscription] =
    useState<Subscription | null>(null);

  const {
    data: userSubscriptions,
    isLoading,
    isError,
  } = useGetSortedSubscriptions(sortBy, sortOrder);

  const handleSort = (column: SortBy) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const handleDelete = (id: string, title: string) => {
    confirmModal(
      () => deleteMutation.mutate(id),
      `Are you sure you want to delete subscription "${title}"?`,
    );
  };

  if (isLoading) return <div>Loading...</div>;
  if (isError || !userSubscriptions) return <div>Error</div>;

  return (
    <div className="flex min-h-0 flex-col justify-center rounded-xl border border-border bg-surface p-3 sm:p-5 lg:p-8">
      {userSubscriptions.length === 0 ? (
        "Add first subscription"
      ) : (
        <>
          <MobileSubscriptionsList
            subscriptions={userSubscriptions}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSortByChange={setSortBy}
            onSortOrderChange={setSortOrder}
            onEdit={setEditedSubscription}
            onDelete={handleDelete}
          />

          <DesktopSubscriptionsTable
            subscriptions={userSubscriptions}
            sortBy={sortBy}
            onSort={handleSort}
            onEdit={setEditedSubscription}
            onDelete={handleDelete}
          />
        </>
      )}

      {editedSubscription && (
        <EditSubscriptionForm
          subscription={editedSubscription}
          onClose={() => setEditedSubscription(null)}
        />
      )}
    </div>
  );
};

export default SubscriptionsList;
