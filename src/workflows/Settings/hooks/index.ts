export {
  usePreferencesForm,
  type UserPreference,
  type ChangeHandler as PreferenceChangeHandler,
} from "./useUserPreferences";
export {
  useFeeDetailsForm,
  type FeeDetail,
  type ChangeHandler as FeeChangeHandler,
} from "./useFeeDetails";
export {
  useSchedule,
  days,
  type ChangeHandler as ScheduleChangeHandler,
  type WeekSchedule,
  type ExistingSession,
  type NewSession,
  type Day,
} from "./useSchedule";
export {
  useBankDetails,
  type BankDetail,
  type BankDetailChangeHandler,
} from "./useBankDetails";
