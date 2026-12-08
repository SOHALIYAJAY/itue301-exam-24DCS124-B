import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PackageOpen, AlertCircle, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { parcelApi } from '../services/api';
import ParcelCard from '../components/ParcelCard';
import LoadingSpinner from '../components/LoadingSpinner';

const STATUS_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'booked', label: 'booked' },
  { value: 'in-transit', label: 'in-transit' },
  { value: 'out-for-delivery', label: 'out-for-delivery' },
  { value: 'delivered', label: 'delivered' },
  { value: 'cancelled', label: 'cancelled' },
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;

    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await parcelApi.getMyParcels(token);
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchParcels();

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    setError('');
    try {
      const data = await parcelApi.cancel(target._id, token);
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? data.parcel : p))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to cancel parcel.');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#F5F2EB]">
            My Parcels
          </h2>
          <p className="mt-1 text-sm text-[#A5A9AC]">
            Track shipments and manage active bookings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="statusFilter" className="sr-only">
            Filter by status
          </label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#2E3338] bg-[#222629] px-3.5 py-2 text-sm text-[#F5F2EB] focus:border-[#E6A23C] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/25"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6A23C] px-4 py-2 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#D4912F]"
          >
            <Plus className="h-4 w-4" />
            Book Parcel
          </Link>
        </div>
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
          <LoadingSpinner label="Fetching your parcels..." />
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#2E3338] bg-[#222629] px-6 py-14 text-center">
          <PackageOpen className="h-10 w-10 text-[#A5A9AC]" />
          <h3 className="mt-3 text-base font-semibold text-[#F5F2EB]">
            No parcels found
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[#A5A9AC]">
            {statusFilter === 'All'
              ? 'You have not booked any shipments yet.'
              : `No shipments currently match the "${statusFilter}" status.`}
          </p>
          {statusFilter === 'All' && (
            <Link
              to="/book"
              className="mt-5 rounded-lg bg-[#E6A23C] px-4 py-2 text-sm font-semibold text-[#111315] hover:bg-[#D4912F]"
            >
              Book Your First Parcel
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
