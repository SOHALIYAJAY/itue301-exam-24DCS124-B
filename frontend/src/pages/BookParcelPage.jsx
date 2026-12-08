import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Scale,
  Zap,
  Truck,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { hubApi, parcelApi } from '../services/api';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1.5');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      setHubsError('');
      try {
        const data = await hubApi.getAll();
        if (active) {
          setHubs(data.hubs || []);
          const firstOperational = (data.hubs || []).find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        if (active) {
          setHubsError(err.message || 'Failed to load dispatch hubs');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const parsedWeight = Number(weightKg);
  const estimatedCharge =
    Number.isFinite(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30
      ? Math.round(
          (50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1)
        )
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const data = await parcelApi.create(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        },
        token
      );
      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('1.5');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Unable to book parcel');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#F5F2EB]">
          Book a Parcel
        </h2>
        <p className="mt-1 text-sm text-[#A5A9AC]">
          Schedule a new shipment from an operational SwiftParcel hub.
        </p>
      </div>

      {hubsLoading ? (
        <div className="rounded-xl border border-[#2E3338] bg-[#222629] p-6">
          <LoadingSpinner label="Loading origin hubs..." />
        </div>
      ) : hubsError ? (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-[#E05B5B]/40 bg-[#E05B5B]/10 p-4 text-sm text-[#E05B5B]"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{hubsError}</span>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-xl border border-[#2E3338] bg-[#222629] p-6 lg:col-span-2"
          >
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-[#E05B5B]/40 bg-[#E05B5B]/10 px-3.5 py-3 text-sm text-[#E05B5B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {bookedParcel && (
              <div
                role="status"
                className="flex flex-col gap-2 rounded-lg border border-[#43B581]/40 bg-[#43B581]/10 p-4 text-sm text-[#43B581]"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Parcel booked successfully!</span>
                </div>
                <p className="text-[#F5F2EB]">
                  Tracking ID:{' '}
                  <span className="font-mono font-semibold text-[#E6A23C]">
                    {bookedParcel.trackingId}
                  </span>{' '}
                  • Final Charge: ₹{bookedParcel.charge}
                </p>
                <Link
                  to="/my-parcels"
                  className="w-fit text-xs font-semibold text-[#E6A23C] underline underline-offset-4 hover:text-[#D4912F]"
                >
                  View in My Parcels →
                </Link>
              </div>
            )}

            {/* Origin Hub Selector */}
            <div className="space-y-1.5">
              <label
                htmlFor="originHubId"
                className="block text-sm font-medium text-[#F5F2EB]"
              >
                Origin Hub <span className="text-[#E6A23C]">*</span>
              </label>
              <select
                id="originHubId"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                required
                className="w-full rounded-lg border border-[#2E3338] bg-[#111315] px-3.5 py-2.5 text-sm text-[#F5F2EB] transition-colors focus:border-[#E6A23C] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/25"
              >
                <option value="" disabled>
                  Select an origin hub
                </option>
                {hubs.map((hub) => (
                  <option
                    key={hub._id}
                    value={hub._id}
                    disabled={!hub.isOperational}
                  >
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id="destinationCity"
                label="Destination City"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Pune"
                icon={MapPin}
                required
              />

              <FormInput
                id="weightKg"
                label="Weight (kg)"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                min="0.1"
                max="30"
                step="0.1"
                icon={Scale}
                helperText="Allowed range: 0.1 kg – 30 kg"
                required
              />
            </div>

            {/* Service Type Selection */}
            <div className="space-y-2">
              <span className="block text-sm font-medium text-[#F5F2EB]">
                Service Type <span className="text-[#E6A23C]">*</span>
              </span>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setServiceType('standard')}
                  className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                    serviceType === 'standard'
                      ? 'border-[#E6A23C] bg-[#E6A23C]/10'
                      : 'border-[#2E3338] bg-[#111315] hover:border-[#A5A9AC]/40'
                  }`}
                >
                  <Truck
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      serviceType === 'standard'
                        ? 'text-[#E6A23C]'
                        : 'text-[#A5A9AC]'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#F5F2EB]">
                      Standard
                    </p>
                    <p className="text-xs text-[#A5A9AC]">
                      Base ₹50 + ₹20/kg
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setServiceType('express')}
                  className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                    serviceType === 'express'
                      ? 'border-[#E6A23C] bg-[#E6A23C]/10'
                      : 'border-[#2E3338] bg-[#111315] hover:border-[#A5A9AC]/40'
                  }`}
                >
                  <Zap
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      serviceType === 'express'
                        ? 'text-[#E6A23C]'
                        : 'text-[#A5A9AC]'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#F5F2EB]">
                      Express
                    </p>
                    <p className="text-xs text-[#A5A9AC]">
                      1.5× priority handling
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !originHubId}
              className="w-full rounded-lg bg-[#E6A23C] px-5 py-2.5 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#D4912F] focus:outline-none focus:ring-2 focus:ring-[#E6A23C]/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Booking Parcel...' : 'Confirm & Book Parcel'}
            </button>
          </form>

          {/* Live Charge Summary */}
          <aside className="h-fit rounded-xl border border-[#2E3338] bg-[#222629] p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#A5A9AC]">
              Fare Estimate
            </h3>
            <div className="mt-4 flex items-baseline gap-1.5">
              <IndianRupee className="h-5 w-5 text-[#E6A23C]" />
              <span className="text-3xl font-bold text-[#F5F2EB]">
                {estimatedCharge !== null ? estimatedCharge : '—'}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#A5A9AC]">
              Calculated using ₹50 base + ₹20/kg
              {serviceType === 'express' ? ' × 1.5 Express multiplier' : ''}.
              Final charge is always computed and verified by the server.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
