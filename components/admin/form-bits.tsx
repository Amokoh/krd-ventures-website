export function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="text-[0.78rem] text-red-600 mt-1.5">{messages[0]}</p>;
}

export function FormBanner({ error, success }: { error?: string; success?: string }) {
  if (error) {
    return (
      <div role="alert" className="border border-red-300 bg-red-50 rounded-sm px-4 py-3 text-[0.85rem] text-red-700">
        {error}
      </div>
    );
  }
  if (success) {
    return (
      <div role="status" className="border border-brand-teal/40 bg-brand-tealSoft rounded-sm px-4 py-3 text-[0.85rem] text-brand-ink">
        {success}
      </div>
    );
  }
  return null;
}
