import { LabsBoard } from "@/components/academy/labs-board";
export default async function LabsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const params = await searchParams;
  return (
    <LabsBoard
      key={params.view || "published"}
      courseView={params.view === "course"}
    />
  );
}
