import { LoadingState } from "@/components/feedback/loading-state";

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4">
      <LoadingState label="Loading Kybern Academy..." />
    </div>
  );
}
