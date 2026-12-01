import {
  getGoogleIdToken,
  revokeGoogleAccess,
  signOutOfGoogle,
} from '@/features/auth/data/api/google-sign-in';
import { createAsyncStorageGuestModeRepository } from '@/features/auth/data/repositories/async-storage-guest-mode-repository';
import { createSupabaseAuthRepository } from '@/features/auth/data/repositories/supabase-auth-repository';
import { makeBrowseAsGuest } from '@/features/auth/domain/useCases/browse-as-guest';
import { makeDeleteAccount } from '@/features/auth/domain/useCases/delete-account';
import { makeObserveAuthState } from '@/features/auth/domain/useCases/observe-auth-state';
import { makeObserveGuestMode } from '@/features/auth/domain/useCases/observe-guest-mode';
import { makeSendEmailCode } from '@/features/auth/domain/useCases/send-email-code';
import { makeSignInWithGoogle } from '@/features/auth/domain/useCases/sign-in-with-google';
import { makeSignOut } from '@/features/auth/domain/useCases/sign-out';
import { makeVerifyEmailCode } from '@/features/auth/domain/useCases/verify-email-code';
import { createSupabaseCartRepository } from '@/features/cart/data/repositories/supabase-cart-repository';
import {
  makeAddToCart,
  makeChangeQuantity,
  makeReloadCart,
  makeRemoveFromCart,
} from '@/features/cart/domain/useCases/change-cart';
import { makeObserveCart } from '@/features/cart/domain/useCases/observe-cart';
import { createAsyncStorageGenderPreferenceRepository } from '@/features/catalog/data/repositories/async-storage-gender-preference-repository';
import { createSupabaseCatalogRepository } from '@/features/catalog/data/repositories/supabase-catalog-repository';
import {
  makeGetGenderPreference,
  makeSetGenderPreference,
} from '@/features/catalog/domain/useCases/gender-preference';
import {
  makeCountCatalogProducts,
  makeGetCatalogFilterOptions,
  makeGetCatalogProducts,
} from '@/features/catalog/domain/useCases/get-catalog-products';
import { makeGetHomeFeed } from '@/features/catalog/domain/useCases/get-home-feed';
import { makeGetProductDetail } from '@/features/catalog/domain/useCases/get-product-detail';
import { makeGetProductsByIds } from '@/features/catalog/domain/useCases/get-products-by-ids';
import { makeGetRailProducts } from '@/features/catalog/domain/useCases/get-rail-products';
import { createSupabaseCheckoutRepository } from '@/features/checkout/data/repositories/supabase-checkout-repository';
import {
  makeGetSavedDetails,
  makePlaceOrder,
} from '@/features/checkout/domain/useCases/place-order';
import { createSupabaseOrderRepository } from '@/features/orders/data/repositories/supabase-order-repository';
import {
  makeGetOrder,
  makeGetOrders,
} from '@/features/orders/domain/useCases/get-orders';
import { createSupabaseProfileRepository } from '@/features/profile/data/repositories/supabase-profile-repository';
import { makeGetProfile } from '@/features/profile/domain/useCases/get-profile';
import { makeObserveProfile } from '@/features/profile/domain/useCases/observe-profile';
import { makeUpdateProfile } from '@/features/profile/domain/useCases/update-profile';
import { createSupabaseWishlistRepository } from '@/features/wishlist/data/repositories/supabase-wishlist-repository';
import { makeObserveWishlist } from '@/features/wishlist/domain/useCases/observe-wishlist';
import { makeToggleWishlist } from '@/features/wishlist/domain/useCases/toggle-wishlist';
import { supabase } from '@/infrastructure/supabase/client';

// Composition root: the only place that knows which implementation backs each repository.
const authRepository = createSupabaseAuthRepository(supabase, {
  getIdToken: getGoogleIdToken,
  signOut: signOutOfGoogle,
  revokeAccess: revokeGoogleAccess,
});

const guestModeRepository = createAsyncStorageGuestModeRepository();

export const authUseCases = {
  auth: {
    sendEmailCode: makeSendEmailCode(authRepository),
    verifyEmailCode: makeVerifyEmailCode(authRepository),
    signInWithGoogle: makeSignInWithGoogle(authRepository),
    signOut: makeSignOut(authRepository, guestModeRepository),
    deleteAccount: makeDeleteAccount(authRepository, guestModeRepository),
    observeAuthState: makeObserveAuthState(authRepository),
    browseAsGuest: makeBrowseAsGuest(guestModeRepository),
    observeGuestMode: makeObserveGuestMode(guestModeRepository),
  },
};

const catalogRepository = createSupabaseCatalogRepository(supabase);
const genderPreferenceRepository =
  createAsyncStorageGenderPreferenceRepository();

export const catalogUseCases = {
  getHomeFeed: makeGetHomeFeed(catalogRepository),
  getRailProducts: makeGetRailProducts(catalogRepository),
  getCatalogProducts: makeGetCatalogProducts(catalogRepository),
  countCatalogProducts: makeCountCatalogProducts(catalogRepository),
  getCatalogFilterOptions: makeGetCatalogFilterOptions(catalogRepository),
  getProductDetail: makeGetProductDetail(catalogRepository),
  getProductsByIds: makeGetProductsByIds(catalogRepository),
  getGenderPreference: makeGetGenderPreference(genderPreferenceRepository),
  setGenderPreference: makeSetGenderPreference(genderPreferenceRepository),
};

const wishlistRepository = createSupabaseWishlistRepository(supabase);

export const wishlistUseCases = {
  observeWishlist: makeObserveWishlist(wishlistRepository),
  toggleWishlist: makeToggleWishlist(wishlistRepository),
};

const profileRepository = createSupabaseProfileRepository(supabase);

export const profileUseCases = {
  getProfile: makeGetProfile(profileRepository),
  updateProfile: makeUpdateProfile(profileRepository),
  observeProfile: makeObserveProfile(profileRepository),
};

const cartRepository = createSupabaseCartRepository(supabase);

export const cartUseCases = {
  observeCart: makeObserveCart(cartRepository),
  addToCart: makeAddToCart(cartRepository),
  changeQuantity: makeChangeQuantity(cartRepository),
  removeFromCart: makeRemoveFromCart(cartRepository),
  reloadCart: makeReloadCart(cartRepository),
};

const checkoutRepository = createSupabaseCheckoutRepository(supabase);

export const checkoutUseCases = {
  getSavedDetails: makeGetSavedDetails(checkoutRepository),
  placeOrder: makePlaceOrder(checkoutRepository),
};

const orderRepository = createSupabaseOrderRepository(supabase);

export const orderUseCases = {
  getOrders: makeGetOrders(orderRepository),
  getOrder: makeGetOrder(orderRepository),
};
