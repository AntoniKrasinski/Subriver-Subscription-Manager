import { useForm, useWatch, type DefaultValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  subscriptionSchema,
  type SubscriptionFormValues,
} from "../schemas/subscriptionSchema";
import FieldError from "../../../components/UI/FieldError";
import ModalLayout from "../../../components/layouts/ModalLayout";
import AddLogo from "./AddLogo";
import { subscriptionCategories } from "../../../lib/subscriptionCategories";
import { yearsFromToday } from "../../../utils/yearsFromToday";

interface SubscriptionFormProps {
  heading: string;
  submitLabel: string;
  pendingLabel: string;
  isPending: boolean;
  defaultValues: DefaultValues<SubscriptionFormValues>;
  onSubmit: (values: SubscriptionFormValues) => void;
  onClose: () => void;
}

const SubscriptionForm = ({
  heading,
  submitLabel,
  pendingLabel,
  isPending,
  defaultValues,
  onSubmit,
  onClose,
}: SubscriptionFormProps) => {
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SubscriptionFormValues>({
    defaultValues,
    resolver: zodResolver(subscriptionSchema),
  });

  const title = useWatch({ control, name: "title" });
  const showImage = useWatch({ control, name: "showImage" });
  const isFreeTrial = useWatch({ control, name: "isFreeTrial" });
  const billingCycle = useWatch({ control, name: "billingCycle" });
  const intervalUnit = useWatch({ control, name: "customBillingIntervalUnit" });
  const maxInterval = intervalUnit === "year" ? 10 : 100;

  return (
    <ModalLayout onClick={onClose}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">{heading}</h2>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit((values) => onSubmit(values))}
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
                maxLength={50}
                required
              />
              <FieldError message={errors.title?.message} />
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
                max="100000"
                step="0.01"
                {...register("price", { valueAsNumber: true })}
                // Cuts everything after the second decimal place while typing.
                onInput={(e) => {
                  const [whole, decimals] = e.currentTarget.value.split(".");
                  if (decimals?.length > 2) {
                    e.currentTarget.value = `${whole}.${decimals.slice(0, 2)}`;
                  }
                }}
                placeholder="0.00"
                required
              />
              <FieldError message={errors.price?.message} />
            </div>

            <div className="formField">
              <label htmlFor="currency">Currency</label>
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
              <select id="billingCycle" {...register("billingCycle")}>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div className="formField">
              <label htmlFor="category">Category</label>
              <select id="category" {...register("category")} required>
                <option value="" disabled>
                  Select a category
                </option>
                {Object.keys(subscriptionCategories).map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <FieldError message={errors.category?.message} />
            </div>
          </div>

          {billingCycle === "custom" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="formField">
                <label htmlFor="customBillingInterval">Billing Interval</label>
                <input
                  id="customBillingInterval"
                  type="number"
                  min="1"
                  max={maxInterval}
                  {...register("customBillingInterval", {
                    valueAsNumber: true,
                    // Drops the value when the field is hidden again.
                    shouldUnregister: true,
                  })}
                  required
                />
                <FieldError message={errors.customBillingInterval?.message} />
              </div>

              <div className="formField">
                <label htmlFor="customBillingIntervalUnit">Interval Unit</label>
                <select
                  id="customBillingIntervalUnit"
                  {...register("customBillingIntervalUnit")}
                  required
                >
                  <option value="day">Days</option>
                  <option value="week">Weeks</option>
                  <option value="month">Months</option>
                  <option value="year">Years</option>
                </select>
              </div>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <label htmlFor="isFreeTrial" className="font-medium">
                Free Trial
              </label>
              <p className="text-xs text-muted mt-1">
                This subscription has a free trial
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
              {isFreeTrial ? "Trial end date" : "Next payment date"}
            </label>
            <input
              id="nextBillingDate"
              type="date"
              min={yearsFromToday(-2)}
              max={yearsFromToday(10)}
              {...register("nextBillingDate")}
              required
            />
            <FieldError message={errors.nextBillingDate?.message} />
          </div>
        </section>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-5 sm:flex-row">
          <button className="cancelButton" type="button" onClick={onClose}>
            Cancel
          </button>

          <button type="submit" disabled={isPending} className="bigButton">
            {isPending ? pendingLabel : submitLabel}
          </button>
        </div>
      </form>
    </ModalLayout>
  );
};

export default SubscriptionForm;
