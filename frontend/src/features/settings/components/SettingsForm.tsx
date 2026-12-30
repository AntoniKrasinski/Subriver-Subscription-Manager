import { useEditPreferences } from "../api/editPreferences";
import { useForm, type SubmitHandler } from "react-hook-form";
import { usePreferences } from "../../../lib/preferences";

interface FormFields {
  currency: "pln" | "usd";
  emailNotifications: boolean;
}

const SettingsForm = () => {
  const preferences = usePreferences();

  if (preferences.isLoading) {
    return <div>loading</div>;
  }
  if (preferences.error || !preferences.data) {
    return <div>error</div>;
  }

  return <PreferencesForm defaultValues={preferences.data} />;
};

const PreferencesForm = ({ defaultValues }: { defaultValues: FormFields }) => {
  const preferencesMutation = useEditPreferences();
  const { register, handleSubmit } = useForm<FormFields>({
    defaultValues: {
      currency: defaultValues.currency,
      emailNotifications: defaultValues.emailNotifications,
    },
  });

  const onSubmit: SubmitHandler<FormFields> = (data) => {
    preferencesMutation.mutate(data);
  };

  return (
    <div className="flex flex-col gap-8 rounded-xl border border-border bg-surface p-4 sm:p-6 lg:p-8">
      <form className="flex flex-col gap-8" onSubmit={handleSubmit(onSubmit)}>
        <section className="flex flex-col gap-6">
          <h2 className="text-lg font-semibold text-text">Preferences</h2>

          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="currency"
                className="text-sm font-medium text-text"
              >
                Display currency
              </label>
            </div>

            <select
              className="md:max-w-fit"
              {...register("currency")}
              id="currency"
            >
              <option value="pln">PLN (zł)</option>
              <option value="usd">USD ($)</option>
            </select>
          </div>
        </section>

        <div className="h-px bg-border" />

        <section className="flex flex-col gap-5">
          <h2 className="text-lg font-semibold text-text">Notifications</h2>

          <div className="flex items-center justify-between gap-6">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="emailNotifications"
                className="text-sm font-medium text-text"
              >
                Email notifications
              </label>
            </div>

            <input
              id="emailNotifications"
              type="checkbox"
              {...register("emailNotifications")}
            />
          </div>
        </section>

        <div className="flex justify-end border-t border-border pt-6">
          <button className="bigButton" type="submit">
            Save changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsForm;
