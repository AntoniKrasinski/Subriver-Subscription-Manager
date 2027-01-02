import Error from "../../../components/UI/Error";
import { useGetSortedSubscriptions } from "../api/getSortedSubscriptions";
import { getDaysUntil } from "../../../utils/getDaysUntl";
import ShowLogo from "./ShowLogo";

const UpcomingPaymentsList = () => {
  const {
    data: subscriptions,
    isLoading,
    isError,
  } = useGetSortedSubscriptions("nextPayment", "asc");

  if (isLoading) return <div>Loading...</div>;
  if (isError || !subscriptions) return <Error />;

  const upcomingPayments = subscriptions.slice(0, 4);

  return (
    <div className="flex flex-col justify-center rounded-xl border border-border bg-surface p-3 sm:p-5">
      {subscriptions.length === 0 ? (
        "No upcoming payments"
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-border xl:hidden">
            {upcomingPayments.map((subscription) => (
              <li
                key={subscription.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl [&_img]:h-full [&_img]:w-full [&_img]:object-cover">
                  <ShowLogo
                    name={subscription.title}
                    showImage={subscription.showImage}
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="data truncate">{subscription.title}</span>
                  <span className="text-sm text-text-muted">
                    {getDaysUntil(subscription.nextBillingDate)}
                  </span>
                </div>
                <span className="data shrink-0">
                  {subscription.price} {subscription.currency}
                </span>
              </li>
            ))}
          </ul>

          <div className="hidden xl:block">
            <table className="w-full border-separate border-spacing-y-4 sm:border-spacing-y-5">
              <thead>
                <tr>
                  <th className="px-3 pb-3 text-left">Name</th>
                  <th className="px-3 pb-3 text-left">Price</th>
                  <th className="px-3 pb-3 text-left">Next payment</th>
                </tr>
              </thead>
              <tbody>
                {upcomingPayments.map((subscription) => (
                  <tr key={subscription.id}>
                    <td className="px-3">
                      <div className="flex items-center w-full">
                        <ShowLogo
                          name={subscription.title}
                          showImage={subscription.showImage}
                        />
                        <span className="data relative left-8">
                          {subscription.title}
                        </span>
                      </div>
                    </td>
                    <td className="data p-3">
                      {subscription.price} {subscription.currency}
                    </td>
                    <td className="px-3">
                      <span className="text-text-muted">
                        {getDaysUntil(subscription.nextBillingDate)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default UpcomingPaymentsList;
