export function UniboxEmptyView({ label = "item" }: { label: string }) {
  return (
    <div className="flex h-full flex-grow flex-col">
      <div className="flex h-full items-center justify-center text-gray-500">
        No {label} Selected
      </div>
    </div>
  );
}
