import { ActivityIndicator, Pressable, View } from 'react-native';

import { useDeleteAccount } from '@/features/auth/presentation/hooks/use-delete-account';
import { useTranslation } from '@/shared/i18n';
import { radius, spacing, useColors } from '@/shared/theme';
import { BottomSheet, Button, ThemedText } from '@/shared/ui';

const BUTTON_HEIGHT = 52;

export interface DeleteAccountSheetProps {
  visible: boolean;
  onDismiss: () => void;
}

// "Delete account?" confirmation. On success the root layout moves to the welcome screen.
export function DeleteAccountSheet({
  visible,
  onDismiss,
}: DeleteAccountSheetProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const { deleteAccount, isDeleting, error } = useDeleteAccount();

  return (
    <BottomSheet
      visible={visible}
      // Can't be closed mid-request, so the result is never hidden.
      onDismiss={isDeleting ? () => {} : onDismiss}
      accessibilityLabel={t('profile.deleteAccountSheet.title')}
    >
      <View style={{ gap: spacing.sm }}>
        <ThemedText variant="headline" accessibilityRole="header">
          {t('profile.deleteAccountSheet.title')}
        </ThemedText>
        <ThemedText variant="bodyLong" color="textSecondary">
          {t('profile.deleteAccountSheet.message')}
        </ThemedText>
      </View>
      {error && (
        <ThemedText variant="error" accessibilityRole="alert">
          {t(`auth.errors.${error}`)}
        </ThemedText>
      )}
      <View style={{ gap: spacing.ms }}>
        {/* Destructive action: error color, which the shared Button has no variant for. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('profile.deleteAccountSheet.confirm')}
          accessibilityState={{ busy: isDeleting }}
          disabled={isDeleting}
          onPress={() => void deleteAccount()}
          style={({ pressed }) => ({
            minHeight: BUTTON_HEIGHT,
            borderRadius: radius.md,
            backgroundColor: colors.error,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.8 : 1,
          })}
        >
          {isDeleting ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <ThemedText variant="headline" style={{ color: colors.surface }}>
              {t('profile.deleteAccountSheet.confirm')}
            </ThemedText>
          )}
        </Pressable>
        <Button
          size="lg"
          variant="outline"
          title={t('profile.deleteAccountSheet.cancel')}
          onPress={onDismiss}
          disabled={isDeleting}
        />
      </View>
    </BottomSheet>
  );
}
