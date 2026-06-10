import { getStatusLabel, getStatusColor, getStatusBg } from '../lib/utils'

interface Props { status: string }

export default function StatusBadge({ status }: Props) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBg(status)} ${getStatusColor(status)}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'AVAILABLE' ? 'bg-[#A96F44]' : status === 'RENTED' ? 'bg-[#D6B477]' : status === 'MAINTENANCE' ? 'bg-[#C48A30]' : status === 'ACTIVE' ? 'bg-[#A96F44]' : status === 'COMPLETED' ? 'bg-[#8CB870]' : status === 'CANCELLED' ? 'bg-[#E07060]' : status === 'PENDING' ? 'bg-[#C48A30]' : 'bg-[#7A6A5C]'}`} />
      {getStatusLabel(status)}
    </span>
  )
}
