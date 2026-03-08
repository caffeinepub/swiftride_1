import { RideStatus } from "../backend.d";

interface Props {
  status: RideStatus;
  className?: string;
}

const STATUS_CONFIG: Record<
  RideStatus,
  { label: string; className: string; dot: string }
> = {
  [RideStatus.Searching]: {
    label: "Searching",
    className: "status-searching",
    dot: "bg-chart-1",
  },
  [RideStatus.DriverAssigned]: {
    label: "Driver Assigned",
    className: "status-assigned",
    dot: "bg-chart-2",
  },
  [RideStatus.InProgress]: {
    label: "In Progress",
    className: "status-inprogress",
    dot: "bg-chart-3",
  },
  [RideStatus.Completed]: {
    label: "Completed",
    className: "status-completed",
    dot: "bg-green-500",
  },
  [RideStatus.Cancelled]: {
    label: "Cancelled",
    className: "status-cancelled",
    dot: "bg-red-400",
  },
};

export default function RideStatusBadge({ status, className = "" }: Props) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG[RideStatus.Searching];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${config.className} ${className}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse-soft`}
      />
      {config.label}
    </span>
  );
}
