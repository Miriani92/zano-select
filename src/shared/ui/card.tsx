import { View, type ViewProps } from 'react-native';

import { borderWidth, radius, spacing, useColors } from '@/shared/theme';

// A bordered surface that groups related content.
export function Card({ style, ...props }: ViewProps) {
  const colors = useColors();

  return (
    <View
      style={[
        {
          padding: spacing.md,
          gap: spacing.sm,
          borderRadius: radius.lg,
          borderWidth: borderWidth.thin,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        style,
      ]}
      {...props}
    />
  );
}
