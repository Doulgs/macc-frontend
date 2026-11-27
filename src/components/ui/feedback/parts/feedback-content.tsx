import type { ComponentPropsWithoutRef } from 'react';
export function FeedbackTitle(props: ComponentPropsWithoutRef<'strong'>) {
  return <strong {...props} />;
}
export function FeedbackDescription(props: ComponentPropsWithoutRef<'p'>) {
  return <p {...props} />;
}
export function FeedbackActions(props: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} />;
}
