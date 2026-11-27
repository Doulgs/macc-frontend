export type SelectColorProps = {
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
  name?: string;
  allowClear?: boolean;
};
