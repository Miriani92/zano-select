import { View } from 'react-native';

import { ThemedText } from '@/shared/ui';

export interface DetailProps {
  label: string;
  value: string;
  /** Lets the customer copy it, e.g. the IBAN. */
  selectable?: boolean;
}

// A small label with its value underneath.
export function Detail({ label, value, selectable }: DetailProps) {
  return (
    <View>
      <ThemedText variant="caption">{label}</ThemedText>
      <ThemedText variant="price" selectable={selectable}>
        {value}
      </ThemedText>
    </View>
  );
}
