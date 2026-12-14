export type SelectColorProps = {
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
  iconOnly?: boolean;
  name?: string;
  id?: string;
  allowClear?: boolean;
  live?: boolean;
};
