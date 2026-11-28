import { Landmark, CreditCard, PiggyBank, Trash2, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ACCOUNT_TYPES } from "@/constants/app-constants"
import type { Account } from "@/types"
import { formatCurrency } from "@/utils/format-utils"

const ACCOUNT_TYPE_ICONS: Record<string, React.ElementType> = {
  CHECKING: Landmark,
  SAVINGS: PiggyBank,
  CREDIT_CARD: CreditCard,
  INVESTMENT: TrendingUp,
}

interface AccountCardProps {
  account: Account
  onDelete: () => void
  /** Masks monetary values (privacy toggle) */
  mask: (value: string) => string
}

export function AccountCard({ account, onDelete, mask }: AccountCardProps) {
  const Icon = ACCOUNT_TYPE_ICONS[account.type] || Landmark
  const typeLabel = ACCOUNT_TYPES.find((t) => t.value === account.type)?.label

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Icon className="h-5 w-5 text-primary" />
          {account.name}
        </CardTitle>
        <Button variant="ghost" size="icon" onClick={onDelete}>
          <Trash2 className="h-4 w-4 text-red-500" />
        </Button>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-1">{typeLabel}</p>
        <p className="text-2xl font-bold tabular-nums">
          {mask(formatCurrency(account.balance))}
        </p>
      </CardContent>
    </Card>
  )
}