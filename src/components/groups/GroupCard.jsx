
import { Link } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';
import Button from '../common/Button';

function GroupCard({ group, isMember = true, onJoin }) {
  return (
    <article className="flex h-full min-h-[220px] flex-col rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md sm:p-6">

      {/* Group Header */}
      <div className="mb-4 flex items-center gap-3">

        <div
          className={`shrink-0 rounded-xl p-3 ${
            isMember ? 'bg-emerald-100' : 'bg-gray-100'
          }`}
        >
          <Users
            size={22}
            className={
              isMember ? 'text-emerald-600' : 'text-gray-600'
            }
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words font-semibold text-gray-900">
            {group.name}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {group.members?.length || 0}{' '}
            {group.members?.length === 1 ? 'Member' : 'Members'}
          </p>
        </div>

      </div>

      {/* Description */}
      <p className="mb-6 flex-1 break-words text-sm leading-6 text-gray-500">
        {group.description || 'No description available.'}
      </p>

      {/* Action */}
      {isMember ? (

        <Link
          to={`/groups/${group.id}`}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 py-3 text-center font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
        >
          View Group
          <ArrowRight size={17} />
        </Link>

      ) : (

        <Button
          onClick={() => onJoin?.(group.id)}
          className="flex min-h-11 w-full items-center justify-center gap-2"
        >
          <Users size={17} />
          Join Group
        </Button>

      )}

    </article>
  );
}

export default GroupCard;
