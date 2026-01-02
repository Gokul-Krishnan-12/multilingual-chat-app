"use client";

type Props = {
  user?: any | null;
};

export default function HistoryPanel({ user }: Props) {
  if (!user) {
    return null; 
  }

  return (
    <aside
      className="hidden lg:block w-90 p-4 border-l
      border-gray-200 dark:border-[#2a2b31]
      bg-gray-50 dark:bg-[#15161b] rounded-r-2xl"
    >
      <h3 className="font-semibold mb-4">
        Chat Info
      </h3>

      <div className="space-y-3 text-sm">
        <div>
          <span className="text-gray-500">Name</span>
          <div className="font-medium">
            {user.name || "—"}
          </div>
        </div>

        <div>
          <span className="text-gray-500">Email</span>
          <div className="font-medium">
            {user.email}
          </div>
        </div>

        <div>
          <span className="text-gray-500">Status</span>
          <div className="text-green-500">
            Online
          </div>
        </div>
      </div>
    </aside>
  );
}
