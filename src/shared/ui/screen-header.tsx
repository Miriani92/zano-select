import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { borderWidth, spacing, touchTarget, useColors } from '@/shared/theme';

import { IconButton } from './icon-button';
import { ThemedText } from './text';

export interface ScreenHeaderProps {
  title: string;
  onBack: () => void;
}

// Back button and title for full screens opened over the tabs.
export function ScreenHeader({ title, onBack }: ScreenHeaderProps) {
  const colors = useColors();
  const { t } = useTranslation();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.ms,
        paddingBottom: spacing.sm,
        borderBottomWidth: borderWidth.thin,
        borderBottomColor: colors.border,
      }}
    >
      <IconButton
        accessibilityLabel={t('common.back')}
        onPress={onBack}
        style={{ width: touchTarget, height: touchTarget }}
      >
        <Ionicons name="chevron-back" size={22} color={colors.text} />
      </IconButton>
      <ThemedText
        variant="sectionTitle"
        accessibilityRole="header"
        numberOfLines={1}
        style={{ flex: 1 }}
      >
        {title}
      </ThemedText>
    </View>
  );
}
