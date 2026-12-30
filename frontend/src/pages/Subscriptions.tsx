import { useState } from "react";
import ProtectedRoute from "../components/layouts/ProtectedRoute";
import AppLayout from "../components/layouts/AppLayout";
import SubscriptionsList from "../features/subscriptions/components/SubscriptionsList";
import AddSubscriptionForm from "../features/subscriptions/components/AddSubscriptionForm";

const Subscriptions = () => {
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <div className="">
            <h1>Subscriptions</h1>
            <p>Add and edit your subscriptions</p>
          </div>
          <button
            type="button"
            className="bigButton"
            onClick={() => setIsAddFormOpen(true)}
          >
            Add Subscription
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          <SubscriptionsList />
        </div>

        {isAddFormOpen && (
          <AddSubscriptionForm onClose={() => setIsAddFormOpen(false)} />
        )}
      </AppLayout>
    </ProtectedRoute>
  );
};

export default Subscriptions;
