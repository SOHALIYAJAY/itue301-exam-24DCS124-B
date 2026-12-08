import { MapPin, Package, Scale, Zap, IndianRupee, XCircle } from 'lucide-react';
import StatusBadge from './StatusBadge';

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#2E3338] bg-[#222629] p-5 transition-colors hover:border-[#E6A23C]/40">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#2E3338] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#191C1F] text-[#E6A23C]">
              <Package className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#A5A9AC]">
                Tracking ID
              </p>
              <div className="flex items-center gap-2">
                <p className="font-mono text-sm font-semibold text-[#F5F2EB]">
                  {trackingId}
                </p>
                {serviceType === 'express' && (
                  <span className="inline-flex items-center gap-1 rounded bg-[#E6A23C]/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#E6A23C]">
                    <Zap className="h-2.5 w-2.5" />
                    EXPRESS
                  </span>
                )}
              </div>
            </div>
          </div>

          <StatusBadge status={status} />
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div className="col-span-2">
            <dt className="flex items-center gap-1.5 text-xs text-[#A5A9AC]">
              <MapPin className="h-3.5 w-3.5 text-[#E6A23C]" />
              Destination
            </dt>
            <dd className="mt-0.5 font-medium text-[#F5F2EB]">
              {destinationCity}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs text-[#A5A9AC]">
              <Scale className="h-3.5 w-3.5" />
              Weight
            </dt>
            <dd className="mt-0.5 font-medium text-[#F5F2EB]">{weightKg} kg</dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs text-[#A5A9AC]">
              <Zap className="h-3.5 w-3.5" />
              Service
            </dt>
            <dd className="mt-0.5 font-medium capitalize text-[#F5F2EB]">
              {serviceType}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs text-[#A5A9AC]">
              <IndianRupee className="h-3.5 w-3.5" />
              Charge
            </dt>
            <dd className="mt-0.5 font-semibold text-[#E6A23C]">₹{charge}</dd>
          </div>
        </dl>
      </div>

      {status === 'booked' && onCancel && (
        <div className="mt-4 border-t border-[#2E3338] pt-4">
          <button
            type="button"
            onClick={() => onCancel(trackingId)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E05B5B]/40 bg-[#E05B5B]/10 px-3 py-2 text-xs font-semibold text-[#E05B5B] transition-colors hover:bg-[#E05B5B]/20"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel Booking
          </button>
        </div>
      )}
    </article>
  );
}
