import { Detail } from '@/features/orders/presentation/components/detail';
import { BANK_ACCOUNT } from '@/shared/config/store';
import { useTranslation } from '@/shared/i18n';
import { useLocalized } from '@/shared/i18n/use-localized';
import { Card } from '@/shared/ui';
import { formatPrice } from '@/shared/utils/money';

export interface TransferDetailsProps {
  orderNumber: number;
  amount: number;
}

// Where to send the money for a courier order.
export function TransferDetails({ orderNumber, amount }: TransferDetailsProps) {
  const { t } = useTranslation();
  const localized = useLocalized();

  return (
    <Card>
      <Detail
        label={t('orders.transfer.recipient')}
        value={localized(BANK_ACCOUNT.recipient)}
        selectable
      />
      <Detail
        label={t('orders.transfer.iban')}
        value={BANK_ACCOUNT.iban}
        selectable
      />
      <Detail
        label={t('orders.transfer.amount')}
        value={formatPrice(amount)}
        selectable
      />
      <Detail
        label={t('orders.transfer.reference')}
        value={t('orders.number', { number: orderNumber })}
        selectable
      />
    </Card>
  );
}
