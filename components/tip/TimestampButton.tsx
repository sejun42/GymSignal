import { YouTubeOpenButton } from "@/components/tip/YouTubeOpenButton";

type TimestampButtonProps = {
  videoId: string;
  startSec?: number;
  label: string;
  variant?: "primary" | "secondary";
};

export function TimestampButton({ videoId, startSec, label, variant = "primary" }: TimestampButtonProps) {
  return <YouTubeOpenButton videoId={videoId} startSec={startSec} label={label} variant={variant} />;
}
