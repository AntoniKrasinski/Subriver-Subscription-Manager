import type { Dispatch, SetStateAction } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { CreateSubscription } from "../../../types/api";
import { useAddSubscription } from "../api/addSubscription";
import ModalLayout from "../../../components/layouts/ModalLayout";
import AddLogo from "./AddLogo";
import { usePreferences } from "../../settings/api/GetPreferences";
import { subscriptionCategories } from "../../../lib/subscriptionCategories";

type AddSubscriptionFormValues = Omit<
  CreateSubscription,
  "nextBillingDate" | "isFreeTrial"
> & {
  isFreeTrial: boolean;
  nextBillingDate: string;
};

const AddSubscriptionForm = ({
  setIsOpen,
}: {
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  const addSubscriptionMutation = useAddSubscription({
    onSuccess: () => {
      setIsOpen(false);
    },
  });

  const userPreferences = usePreferences();

  const { control, register, handleSubmit, setValue } =
    useForm<AddSubscriptionFormValues>({
      defaultValues: {
        price: 0,
        title: "",
        showImage: true,
        billingCycle: "monthly",
        customBillingInterval: undefined,
        customBillingIntervalUnit: undefined,
        category: "Other",
        currency: userPreferences.data?.currency,
        isFreeTrial: false,
        nextBillingDate: "",
      },
    });

  const title = useWatch({ control, name: "title" });
  const showImage = useWatch({ control, name: "showImage" });
  const isFreeTrial = useWatch({ control, name: "isFreeTrial" });
  const billingCycle = useWatch({ control, name: "billingCycle" });

  return (
    <ModalLayout onClick={() => setIsOpen(false)}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Add Subscription</h2>
      </div>

      <form
        onSubmit={handleSubmit((subscriptionData) =>
          addSubscriptionMutation.mutate(subscriptionData),
        )}
        className="flex flex-col gap-6"
      >
        <section className="flex flex-col gap-4">
          <div className="flex items-end gap-4">
            <div className="formField flex-1 min-w-0">
              <label htmlFor="title">Subscription Name</label>
              <input
                id="title"
                type="text"
                {...register("title")}
                placeholder="e.g. Netflix"
                required
              />
            </div>

            <AddLogo
              name={title}
              showImage={showImage}
              setShowImage={(value) =>
                setValue("showImage", value, { shouldDirty: true })
              }
            />
          </div>

          <div className="grid grid-cols-[1fr_120px] gap-3">
            <div className="formField">
              <label htmlFor="price">Price</label>
              <input
                id="price"
                type="number"
                min="0"
                step="0.01"
                {...register("price", { valueAsNumber: true })}
                placeholder="0.00"
                required
              />
            </div>

            <div className="formField">
              <label htmlFor="currency">Waluta</label>
              <select id="currency" {...register("currency")}>
                <option value="pln">PLN</option>
                <option value="usd">USD</option>
              </select>
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="formField">
              <label htmlFor="billingCycle">Billing cycle</label>
              <select id="billingCycle"  {...register("billingCycle")} required>
                <option value="weekly">Tygodniowo</option>
                <option value="monthly">Miesięcznie</option>
                <option value="yearly">Rocznie</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div className="formField">
              <label htmlFor="category">Category</label>
              <select id="category"  {...register("category")} required>
                <option value="" disabled>
                  Select a category
                </option>
                {Object.keys(subscriptionCategories).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {billingCycle === "custom" && (
          <section className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="formField">
                <label
                  htmlFor="customBillingInterval"
                  
                >
                  Billing Interval
                </label>
                <input type="number" required min={1} max={100} {...register("customBillingInterval", { min: 1, max: 100, valueAsNumber: true })}/>
              </div>

              <div className="formField">
                <label
                  htmlFor="customBillingIntervalUnit"
                  
                >
                  Interval Unit
                </label>
                <select id="customBillingIntervalUnit" {...register("customBillingIntervalUnit")} required>
                  <option value="day">Days</option>
                  <option value="week">Weeks</option>
                  <option value="month">Months</option>
                  <option value="year">Years</option>
                </select>
              </div>
            </div>
          </section>
        )}

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="isFreeTrial" className="font-medium">
                Free Trial
              </label>
              <p className="text-xs text-muted mt-1">
                Subskrypcja posiada okres próbny
              </p>
            </div>

            <input
              id="isFreeTrial"
              type="checkbox"
              {...register("isFreeTrial")}
              className="size-4 accent-primary"
            />
          </div>

          <div className="formField">
            <label htmlFor="nextBillingDate">
              {isFreeTrial
                ? "Koniec okresu próbnego"
                : "Data następnej płatności"}
            </label>
            <input
              id="nextBillingDate"
              type="date"
              {...register("nextBillingDate")}
              required
            />
          </div>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-5 sm:flex-row">
          <button
            className="cancelButton"
            type="button"
            onClick={() => setIsOpen(false)}
          >
            Anuluj
          </button>

          <button
            type="submit"
            disabled={addSubscriptionMutation.isPending}
            className="bigButton"
          >
            {addSubscriptionMutation.isPending
              ? "Dodawanie..."
              : "Dodaj subskrypcję"}
          </button>
        </div>
      </form>
    </ModalLayout>
  );
};

export default AddSubscriptionForm;
