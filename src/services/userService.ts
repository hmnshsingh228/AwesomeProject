/**
 * Data layer: uses Swift Native Module only. No direct API calls from JS.
 */

import { UserAPIModule } from '../native/UserAPIModule';
import type { User, UsersListResponse, UserDetailsResponse } from '../types/user';

function assertUserAPIAvailable(): asserts UserAPIModule is NonNullable<typeof UserAPIModule> {
  if (!UserAPIModule) {
    throw new Error('UserAPI native module is not available.');
  }
}

export async function getUsers(limit: number, skip: number): Promise<UsersListResponse> {
  assertUserAPIAvailable();
  const response = await UserAPIModule.getUsersWithLimit(limit, skip);
  return response as UsersListResponse;
}

export async function getUserById(userId: number): Promise<User> {
  assertUserAPIAvailable();
  const response = await UserAPIModule.getUserById(userId);
  return response as UserDetailsResponse;
}
