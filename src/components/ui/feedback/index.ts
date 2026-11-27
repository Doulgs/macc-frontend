'use client';
import { FeedbackRoot } from './core/feedback-root';
import { FeedbackTitle, FeedbackDescription, FeedbackActions } from './parts/feedback-content';
import { LoadingState } from './parts/feedback-loading';
export const Feedback = Object.assign(FeedbackRoot, {
  Root: FeedbackRoot,
  Title: FeedbackTitle,
  Description: FeedbackDescription,
  Actions: FeedbackActions,
  Loading: LoadingState,
});
export { EmptyState, ErrorState } from './integrations/legacy-feedback';
export { LoadingState };
