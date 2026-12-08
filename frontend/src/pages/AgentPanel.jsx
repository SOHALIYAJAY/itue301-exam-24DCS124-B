import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Truck,
  Search,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { parcelApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const NEXT_ACTION_LABEL = {
  booked: 'Dispatch (In Transit)',
  'in-transit': 'Out for Delivery',
  'out-for-delivery': 'Mark Delivered',
};

export default function AgentPanel() {
  const { token } = useAuth();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState('');

  const loadParcels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await parcelApi.getAll(token);
      setParcels(data.parcels || []);
    } catch (err) {
      setError(err.message || 'Failed to load parcel operations');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadParcels();
  }, [loadParcels]);

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = NEXT_STATUS[parcel.status];
    if (!nextStatus) return;

    setUpdatingId(parcel._id);
    setError('');
    try {
      const data = await parcelApi.updateStatus(parcel._id, nextStatus, token);
      setParcels((prev) =>
        prev.map((p) => (p._id === parcel._id ? data.parcel : p))
      );
    } catch (err) {
      setError(err.message || 'Status update failed');
    } finally {
      setUpdatingId('');
    }
  };

  const stats = useMemo(() => {
    return {
      total: parcels.length,
      active: parcels.filter((p) =>
        ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
      ).length,
      delivered: parcels.filter((p) => p.status === 'delivered').length,
    };
  }, [parcels]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return parcels.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesQuery =
        !query ||
        p.trackingId.toLowerCase().includes(query) ||
        p.destinationCity.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [parcels, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#F5F2EB]">
            Agent Operations Panel
          </h2>
          <p className="mt-1 text-sm text-[#A5A9AC]">
            Manage dispatch queues and advance shipment milestones.
          </p>
        </div>

        <button
          type="button"
          onClick={loadParcels}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-[#2E3338] bg-[#222629] px-3.5 py-2 text-sm font-medium text-[#F5F2EB] transition-colors hover:border-[#E6A23C]/50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Queue
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#2E3338] bg-[#222629] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#A5A9AC]">
            Total Shipments
          </p>
          <p className="mt-1 text-2xl font-bold text-[#F5F2EB]">{stats.total}</p>
        </div>
        <div className="rounded-xl border border-[#2E3338] bg-[#222629] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#A5A9AC]">
            Active Queue
          </p>
          <p className="mt-1 text-2xl font-bold text-[#E6A23C]">{stats.active}</p>
        </div>
        <div className="rounded-xl border border-[#2E3338] bg-[#222629] p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-[#A5A9AC]">
            Delivered
          </p>
          <p className="mt-1 text-2xl font-bold text-[#43B581]">
            {stats.delivered}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A5A9AC]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by tracking ID or destination city..."
            aria-label="Search shipments"
            className="w-full rounded-lg border border-[#2E3338] bg-[#222629] py-2 pr-3.5 pl-10 text-sm text-[#F5F2EB] placeholder-[#A5A9AC]/60 focus:border-[#E6A23C] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/25"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter operations by status"
          className="rounded-lg border border-[#2E3338] bg-[#222629] px-3.5 py-2 text-sm text-[#F5F2EB] focus:border-[#E6A23C] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/25"
        >
          <option value="all">All Statuses</option>
          <option value="booked">Booked</option>
          <option value="in-transit">In Transit</option>
          <option value="out-for-delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-[#E05B5B]/40 bg-[#E05B5B]/10 p-4 text-sm text-[#E05B5B]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#2E3338] bg-[#222629] p-8">
          <LoadingSpinner label="Loading parcel operations..." />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#2E3338] bg-[#222629] px-6 py-12 text-center">
          <Truck className="h-10 w-10 text-[#A5A9AC]" />
          <p className="mt-3 text-sm font-medium text-[#F5F2EB]">
            No matching parcels in queue
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#2E3338] bg-[#222629]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#2E3338] bg-[#191C1F] text-xs uppercase tracking-wider text-[#A5A9AC]">
                  <th className="px-4 py-3.5 font-semibold">Tracking ID</th>
                  <th className="px-4 py-3.5 font-semibold">Route</th>
                  <th className="px-4 py-3.5 font-semibold">Details</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E3338]">
                {filtered.map((parcel) => {
                  const nextAction = NEXT_ACTION_LABEL[parcel.status];
                  return (
                    <tr
                      key={parcel._id}
                      className="transition-colors hover:bg-[#191C1F]/60"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#F5F2EB]">
                        {parcel.trackingId}
                      </td>
                      <td className="px-4 py-3.5 text-[#F5F2EB]">
                        {parcel.originHubId?.city || 'Hub'} →{' '}
                        {parcel.destinationCity}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#A5A9AC]">
                        {parcel.weightKg} kg •{' '}
                        <span className="capitalize">{parcel.serviceType}</span>{' '}
                        • ₹{parcel.charge}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={parcel.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {nextAction ? (
                          <button
                            type="button"
                            disabled={updatingId === parcel._id}
                            onClick={() => handleAdvanceStatus(parcel)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6A23C] px-3 py-1.5 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#D4912F] disabled:opacity-60"
                          >
                            <span>
                              {updatingId === parcel._id
                                ? 'Updating...'
                                : nextAction}
                            </span>
                            {updatingId !== parcel._id && (
                              <ArrowRight className="h-3.5 w-3.5" />
                            )}
                          </button>
                        ) : (
                          <span className="text-xs text-[#A5A9AC]">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
