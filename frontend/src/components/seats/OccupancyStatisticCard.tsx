interface OccupancyStatisticCardProps {
  label: string;
  value: string;
  description: string;
  variant: 'total' | 'available' | 'occupied' | 'maintenance';
}

const VARIANT_CLASSES: Record<
  OccupancyStatisticCardProps['variant'],
  { card: string; label: string; value: string; desc: string }
> = {
  total: {
    card: 'border-[#EAECF0] bg-[#F2F4F7]',
    label: 'text-[#667085]',
    value: 'text-[#101828]',
    desc: 'text-[#667085]',
  },
  available: {
    card: 'border-[#C6EBD8] bg-[#EAF5EF]',
    label: 'text-[#27845C]',
    value: 'text-[#27845C]',
    desc: 'text-[#27845C]',
  },
  occupied: {
    card: 'border-[#101828] bg-[#101828]',
    label: 'text-[#D0D5DD]',
    value: 'text-white',
    desc: 'text-[#D0D5DD]',
  },
  maintenance: {
    card: 'border-[#F8D0D3] bg-[#FCEBEC]',
    label: 'text-[#D05C65]',
    value: 'text-[#D05C65]',
    desc: 'text-[#D05C65]',
  },
};

/**
 * Equal-width & equal-height occupancy statistic card matching Section 4 & 13 color variants.
 */
export function OccupancyStatisticCard({
  label,
  value,
  description,
  variant,
}: OccupancyStatisticCardProps) {
  const cls = VARIANT_CLASSES[variant];

  return (
    <article
      className={`flex h-full flex-col justify-between rounded-[12px] border p-2.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] sm:p-3.5 ${cls.card}`}
    >
      <span
        className={`truncate text-[9.5px] font-bold uppercase tracking-[0.05em] sm:text-[10.5px] ${cls.label}`}
      >
        {label}
      </span>

      <p
        className={`mt-1.5 tabular-nums text-[22px] font-bold leading-[26px] tracking-[-0.02em] sm:text-[26px] ${cls.value}`}
      >
        {value}
      </p>

      <p className={`mt-1 truncate text-[10px] font-medium sm:text-[11px] ${cls.desc}`}>
        {description}
      </p>
    </article>
  );
}
