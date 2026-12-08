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
    <article className="flex flex-col justify-between rounded-xl border border-[#2E3338] bg-[#222629] p-3.5 transition-colors hover:border-[#E6A23C]/40">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-[#2E3338] pb-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#191C1F] text-[#E6A23C]">
              <Package className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate font-mono text-xs font-semibold text-[#F5F2EB]">
                  {trackingId}
                </p>
                {serviceType === 'express' && (
                  <span className="inline-flex shrink-0 items-center gap-0.5 rounded bg-[#E6A23C]/20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#E6A23C]">
                    <Zap className="h-2.5 w-2.5" />
                    EXPRESS
                  </span>
                )}
              </div>
            </div>
          </div>

          <StatusBadge status={status} />
        </div>

        <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
          <div>
            <dt className="flex items-center gap-1 text-[11px] text-[#A5A9AC]">
              <MapPin className="h-3 w-3 text-[#E6A23C]" />
              Destination
            </dt>
            <dd className="mt-0.5 truncate font-medium text-[#F5F2EB]">
              {destinationCity}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1 text-[11px] text-[#A5A9AC]">
              <IndianRupee className="h-3 w-3" />
              Charge
            </dt>
            <dd className="mt-0.5 font-semibold text-[#E6A23C]">₹{charge}</dd>
          </div>

          <div>
            <dt className="flex items-center gap-1 text-[11px] text-[#A5A9AC]">
              <Scale className="h-3 w-3" />
              Weight
            </dt>
            <dd className="mt-0.5 font-medium text-[#F5F2EB]">{weightKg} kg</dd>
          </div>

          <div>
            <dt className="flex items-center gap-1 text-[11px] text-[#A5A9AC]">
              <Zap className="h-3 w-3" />
              Service
            </dt>
            <dd className="mt-0.5 font-medium capitalize text-[#F5F2EB]">
              {serviceType}
            </dd>
          </div>
        </dl>
      </div>

      {status === 'booked' && onCancel && (
        <div className="mt-3 border-t border-[#2E3338] pt-2.5">
          <button
            type="button"
            onClick={() => onCancel(trackingId)}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E05B5B]/40 bg-[#E05B5B]/10 px-2.5 py-1.5 text-xs font-semibold text-[#E05B5B] transition-colors hover:bg-[#E05B5B]/20"
          >
            <XCircle className="h-3.5 w-3.5" />
            Cancel Booking
          </button>
        </div>
      )}
    </article>
  );
}
