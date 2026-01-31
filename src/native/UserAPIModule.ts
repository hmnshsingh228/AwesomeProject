/**
 * Typed NativeModule interface for UserAPI (Swift bridge).
 * All API calls are performed in Swift; this only invokes the bridge.
 */

import { NativeModules, Platform } from 'react-native';
import type { UsersListResponse, UserDetailsResponse } from '../types/user';

export interface UserAPIModuleSpec {
  getUsersWithLimit(limit: number, skip: number): Promise<UsersListResponse>;
  getUserById(userId: number): Promise<UserDetailsResponse>;
}

const UserAPI = NativeModules.UserAPI as UserAPIModuleSpec | undefined;

if (Platform.OS === 'ios' && !UserAPI) {
  console.warn(
    'UserAPI native module is not available. Ensure the iOS app is built with the native module.'
  );
}

export const UserAPIModule =
  Platform.OS === 'ios' && UserAPI ? UserAPI : null;
