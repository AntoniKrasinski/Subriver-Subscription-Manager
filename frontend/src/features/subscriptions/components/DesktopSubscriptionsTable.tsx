import { ChevronsUpDown } from "lucide-react";
import ShowLogo from "./ShowLogo";
import { getDaysUntil } from "../../../utils/getDaysUntl";
import type { SortBy, Subscription } from "../../../types/api";
import { subscriptionCategories } from "../../../lib/subscriptionCategories";

type Props = {
  subscriptions: Subscription[];
  sortBy: SortBy;
  onSort: (column: SortBy) => void;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string, title: string) => void;
};

const columns = [
  { label: "Name", value: "name" },
  { label: "Category", value: null },
  { label: "Price", value: "price" },
  { label: "Billing cycle", value: null },
  { label: "Next payment", value: "nextPayment" },
] as const;

const getBillingCycle = (subscription: Subscription) => {
  if (subscription.billingCycle !== "custom") {
    return subscription.billingCycle;
  }

  const { customBillingInterval, customBillingIntervalUnit } = subscription;

  return `${customBillingInterval} ${customBillingIntervalUnit}${
    customBillingInterval === 1 ? "" : "s"
  }`;
};

const DesktopSubscriptionsTable = ({
  subscriptions,
  sortBy,
  onSort,
  onEdit,
  onDelete,
}: Props) => {
  return (
    <div className="hidden min-h-0 flex-1 overflow-auto md:block">
      <table className="w-full min-w-[760px] border-separate border-spacing-y-4 sm:border-spacing-y-6">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.label} className="px-3 pb-3 text-left">
                {column.value ? (
                  <button
                    type="button"
                    onClick={() => onSort(column.value)}
                    className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0"
                  >
                    {column.label}

                    <ChevronsUpDown
                      size={sortBy === column.value ? 16 : 14}
                      className={
                        sortBy === column.value ? "text-primary" : "text-black"
                      }
                    />
                  </button>
                ) : (
                  column.label
                )}
              </th>
            ))}

            <th className="px-3 pb-3 text-left">Status</th>

            <th className="px-3 pb-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {subscriptions.map((subscription) => (
            <tr key={subscription.id}>
              <td className="px-3">
                <div className="flex w-full items-center">
                  <ShowLogo
                    name={subscription.title}
                    showImage={subscription.showImage}
                  />

                  <span className="data relative left-8">
                    {subscription.title}
                  </span>
                </div>
              </td>

              <td className="px-3">
                <span
                  className={`badge rounded-xl px-2 py-1 text-primary-strong`}
                  style={{
                    backgroundColor: `${subscriptionCategories[subscription.category]}40`,
                  }}
                >
                  {subscription.category}
                </span>
              </td>

              <td className="data p-3">
                {subscription.price} {subscription.currency}
              </td>

              <td className="px-3">{getBillingCycle(subscription)}</td>

              <td className="px-3">
                <span className="text-text-muted">
                  {getDaysUntil(subscription.nextBillingDate)}
                </span>
              </td>

              <td className="px-3">
                <span className="badge rounded-xl bg-success-soft px-2 py-1 text-success">
                  Active
                </span>
              </td>

              <td className="px-3">
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(subscription)}
                    className="softButton min-h-9 px-4 text-base"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onDelete(subscription.id, subscription.title)
                    }
                    className="min-h-9 cursor-pointer rounded-xl border-0 bg-danger-soft px-4 py-2 text-danger"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DesktopSubscriptionsTable;
