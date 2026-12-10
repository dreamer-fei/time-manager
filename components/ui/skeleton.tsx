import { cn } from "@/lib/utils";

/** 骨架屏基础块：灰色占位 + 呼吸动画 */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}
