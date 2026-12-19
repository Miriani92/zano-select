import {
  FunctionsFetchError,
  isAuthApiError,
  isAuthRetryableFetchError,
  type SupabaseClient,
} from '@supabase/supabase-js';

import { toUser } from '@/features/auth/data/dto/user-dto';
import {
  AuthError,
  type AuthErrorCode,
} from '@/features/auth/domain/entities/auth-error';
import type { AuthRepository } from '@/features/auth/domain/repositories/auth-repository';
import { REVIEW_EMAIL } from '@/shared/config/review';

function codeFor(error: unknown): AuthErrorCode {
  if (isAuthRetryableFetchError(error)) return 'network';
  if (!isAuthApiError(error)) return 'unknown';

  switch (error.code) {
    case 'otp_expired':
    case 'invalid_credentials': // wrong review-account password
      return 'invalidCode';
    case 'email_address_invalid':
    case 'validation_failed':
      return 'invalidEmail';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'rateLimited';
    default:
      return 'unknown';
  }
}

// supabase-js keeps the stored session when its sign-out request fails (e.g.
// offline) and has no public way to drop it, so this calls the private method.
// It clears storage and notifies auth listeners. Recheck on supabase-js upgrades.
async function removeStoredSession(client: SupabaseClient): Promise<void> {
  const auth = client.auth as unknown as { _removeSession(): Promise<void> };
  await auth._removeSession();
}

function toAuthError(error: unknown): AuthError {
  const message = error instanceof Error ? error.message : undefined;
  return new AuthError(codeFor(error), message);
}

export interface GoogleAuthProvider {
  /** Returns a Google ID token, or null if the user cancels. */
  getIdToken(): Promise<string | null>;
  signOut(): Promise<void>;
  /** Removes the app's access to the Google account, if there is one. */
  revokeAccess(): Promise<void>;
}

export function createSupabaseAuthRepository(
  client: SupabaseClient,
  google: GoogleAuthProvider,
): AuthRepository {
  return {
    async signInWithGoogle() {
      const idToken = await google.getIdToken();
      if (!idToken) return null;
      const { data, error } = await client.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });
      if (error) throw toAuthError(error);
      if (!data.user) throw new AuthError('unknown', 'No user after Google');
      return toUser(data.user);
    },

    async sendEmailCode(email) {
      if (email === REVIEW_EMAIL) return;
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true },
      });
      if (error) throw toAuthError(error);
    },

    async verifyEmailCode(email, code) {
      const { data, error } =
        email === REVIEW_EMAIL
          ? await client.auth.signInWithPassword({ email, password: code })
          : await client.auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw toAuthError(error);
      if (!data.user) throw new AuthError('unknown', 'No user after verify');
      return toUser(data.user);
    },

    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) throw toAuthError(error);
      await google.signOut();
    },

    async deleteAccount() {
      // invoke() sends the session's access token, which tells the function who to delete.
      const { error } = await client.functions.invoke('delete-account');
      if (error) {
        throw new AuthError(
          error instanceof FunctionsFetchError ? 'network' : 'unknown',
          error.message,
        );
      }
      // The account is gone, so nothing below may fail the deletion.
      const { error: signOutError } = await client.auth.signOut({
        scope: 'local',
      });
      if (signOutError) await removeStoredSession(client);
      await google.revokeAccess();
    },

    async getCurrentUser() {
      // Reads the stored session; no network call.
      const { data, error } = await client.auth.getSession();
      if (error) throw toAuthError(error);
      return data.session ? toUser(data.session.user) : null;
    },

    onAuthStateChange(listener) {
      const { data } = client.auth.onAuthStateChange((_event, session) => {
        listener(session ? toUser(session.user) : null);
      });
      return () => data.subscription.unsubscribe();
    },
  };
}
