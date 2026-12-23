
function MemberList({ members = [], creatorId }) {
  if (!members.length) {
    return (
      <div className="rounded-lg bg-gray-50 px-4 py-6 text-center">
        <p className="text-sm text-gray-500">No members found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {members.map((member) => {
        const isAdmin = member.id === creatorId;

        const initials = member.name
          ?.trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase() || "U";

        return (
          <div
            key={member.id}
            className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-gray-100 bg-white p-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                {initials}
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {member.name || "Unknown User"}
                </p>

                <p className="truncate text-xs text-gray-500">
                  {member.email || "No email available"}
                </p>
              </div>
            </div>

            {isAdmin && (
              <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                Admin
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default MemberList;
