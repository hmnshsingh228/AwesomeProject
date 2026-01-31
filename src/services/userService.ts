/**
 * Data layer: uses Swift Native Module only. No direct API calls from JS.
 */

import { UserAPIModule } from '../native/UserAPIModule';
import type {
  User,
  UsersListResponse,
} from '../types/user';

/**
 * Assertion helper — MUST take the module as a parameter
 */
function assertUserAPIAvailable(
  module: typeof UserAPIModule
): asserts module is NonNullable<typeof UserAPIModule> {
  if (!module) {
    throw new Error('UserAPI native module is not available.');
  }
}

export async function getUsers(
  limit: number,
  skip: number
): Promise<UsersListResponse> {
  assertUserAPIAvailable(UserAPIModule);
  return UserAPIModule.getUsersWithLimit(limit, skip);
}

export async function getUserById(userId: number): Promise<User> {
  assertUserAPIAvailable(UserAPIModule);
  return UserAPIModule.getUserById(userId);
}
