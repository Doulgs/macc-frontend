export type DateRange = { startDate: string; endDate: string };
export type DateRangePreset = { label: string; value: DateRange };
export type DateRangePickerProps = {
  value: DateRange;
  onValueChange: (value: DateRange) => void;
  presets?: DateRangePreset[];
  label?: string;
  triggerLabel?: string;
  disabled?: boolean;
  maxDays?: number;
  className?: string;
};
