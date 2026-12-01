import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { borderWidth, radius, spacing, useColors } from '@/shared/theme';
import { ThemedText } from '@/shared/ui';

export interface ChoiceProps {
  label: string;
  selected: boolean;
  onSelect: () => void;
}

// One option of a single-choice list.
export function Choice({ label, selected, onSelect }: ChoiceProps) {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onSelect}
      style={{
        minHeight: 52,
        paddingHorizontal: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.ms,
        borderRadius: radius.md,
        borderWidth: borderWidth.thin,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: colors.surface,
      }}
    >
      <Ionicons
        name={selected ? 'radio-button-on' : 'radio-button-off'}
        size={20}
        color={selected ? colors.primary : colors.textSecondary}
      />
      <ThemedText variant="label">{label}</ThemedText>
    </Pressable>
  );
}
