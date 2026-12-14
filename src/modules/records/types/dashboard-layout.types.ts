/** Position of one widget, in grid units. */
export type DashboardWidgetPosition = { id: string; x: number; y: number; w: number; h: number };

/** Layout contract stored by the API (`/dashboards/{key}/layout`), independent of the grid library. */
export type DashboardLayout = {
  columns: number;
  widgets: DashboardWidgetPosition[];
  /** Cards removed by the user. */
  hidden: string[];
  /** Cards hidden by default that the user added. */
  shown: string[];
};

export type DashboardLayoutResponse = {
  dashboardKey: string;
  layout: DashboardLayout | null;
  version: number;
  updatedAt: string | null;
};
