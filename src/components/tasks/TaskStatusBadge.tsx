import { TaskStatus } from "@/types";

interface TaskStatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

const statusConfig: Record<TaskStatus, { label: string; styles: string }> = {
  todo: {
    label: "Todo",
    styles: "bg-[#252525] text-[#A1A1AA] border border-[#303030]",
  },
  "in-progress": {
    label: "In Progress",
    styles: "bg-[#293431] text-[#5EEAD4] border border-[#5EEAD4]/20",
  },
  done: {
    label: "Done",
    styles: "bg-[#34D399]/10 text-[#34D399] border border-[#34D399]/20",
  },
};

export default function TaskStatusBadge({
  status,
  className = "",
}: TaskStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.todo;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-medium whitespace-nowrap ${config.styles} ${className}`}
    >
      {config.label}
    </span>
  );
}
