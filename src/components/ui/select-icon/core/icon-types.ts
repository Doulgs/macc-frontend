export type SelectIconProps = {
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
  iconOnly?: boolean;
  name?: string;
  allowClear?: boolean;
};
