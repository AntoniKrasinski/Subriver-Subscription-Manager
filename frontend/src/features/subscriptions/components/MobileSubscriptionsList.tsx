
import { ArrowDown, ArrowUp } from "lucide-react";
import ShowLogo from "./ShowLogo";
import { getDaysUntil } from "../../../utils/getDaysUntl";
import type { SortBy, SortOrder, Subscription } from "../../../types/api";
import { subscriptionCategories } from "../../../lib/subscriptionCategories";

type Props = {
  subscriptions: Subscription[];
  sortBy: SortBy;
  sortOrder: SortOrder;
  onSortByChange: (value: SortBy) => void;
  onSortOrderChange: (value: SortOrder) => void;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string, title: string) => void;
};

const sortOptions: { label: string; value: SortBy }[] = [
  { label: "Name", value: "name" },
  { label: "Price", value: "price" },
  { label: "Next payment", value: "nextPayment" },
];

const getBillingCycle = (subscription: Subscription) => {
  if (subscription.billingCycle !== "custom") {
    return subscription.billingCycle;
  }

  const { customBillingInterval, customBillingIntervalUnit } = subscription;

  return `${customBillingInterval} ${customBillingIntervalUnit}${
    customBillingInterval === 1 ? "" : "s"
  }`;
};

const MobileSubscriptionsList = ({
  subscriptions,
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderChange,
  onEdit,
  onDelete,
}: Props) => {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto md:hidden">
      <div className="flex items-center justify-between gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-text-muted">
          Sort by
          <select
            className="min-w-0 flex-1"
            value={sortBy}
            onChange={(event) =>
              onSortByChange(event.target.value as SortBy)
            }
          >
            {sortOptions.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() =>
            onSortOrderChange(sortOrder === "asc" ? "desc" : "asc")
          }
          aria-label={`Sort ${
            sortOrder === "asc" ? "descending" : "ascending"
          }`}
          className="flex h-10 shrink-0 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-sm text-text-muted"
        >
          {sortOrder === "asc" ? (
            <ArrowUp size={16} />
          ) : (
            <ArrowDown size={16} />
          )}
          {sortOrder === "asc" ? "Asc" : "Desc"}
        </button>
      </div>

      {subscriptions.map((subscription) => (
        <article
          key={subscription.id}
          className="min-w-0 rounded-xl border border-border bg-bg p-3"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl [&_img]:h-full [&_img]:w-full [&_img]:object-cover">
              <ShowLogo
                name={subscription.title}
                showImage={subscription.showImage}
              />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="mb-0 truncate text-base">
                {subscription.title}
              </h2>

              <p className="break-words font-semibold">
                {subscription.price} {subscription.currency}
                <span className="ml-1 font-normal text-text-muted">
                  / {getBillingCycle(subscription)}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <span className="rounded-xl px-2 py-1 text-xs text-primary-strong"
                              style={{
                                backgroundColor: `${subscriptionCategories[subscription.category]}40`,
                              }}>
              {subscription.category}
            </span>

            <span className="text-sm text-text-muted">
              {getDaysUntil(subscription.nextBillingDate)}
            </span>

            <span className="rounded-xl bg-success-soft px-2 py-1 text-xs text-success">
              Active
            </span>
          </div>

          <div className="mt-3 flex gap-2 border-t border-border pt-3">
            <button
              type="button"
              onClick={() => onEdit(subscription)}
              className="softButton min-h-10 flex-1"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() =>
                onDelete(subscription.id, subscription.title)
              }
              className="min-h-10 flex-1 dangerButton"
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </div>
  );
};

export default MobileSubscriptionsList;
