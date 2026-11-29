import { useState } from 'react';

import { authUseCases } from '@/di/container';
import type { AuthErrorCode } from '@/features/auth/domain/entities/auth-error';
import { toAuthErrorCode } from '@/features/auth/presentation/hooks/auth-error-code';

export function useDeleteAccount() {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<AuthErrorCode | null>(null);

  // On success the root layout's session guard switches to the signed-out routes.
  async function deleteAccount(): Promise<void> {
    setIsDeleting(true);
    setError(null);
    try {
      await authUseCases.auth.deleteAccount();
    } catch (e) {
      setError(toAuthErrorCode(e));
    } finally {
      setIsDeleting(false);
    }
  }

  return { deleteAccount, isDeleting, error };
}
