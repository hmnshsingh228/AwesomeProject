/**
 * User and API response types for DummyJSON API.
 * No usage of "any" - strongly typed.
 */

export interface UserAddress {
  address?: string;
  city: string;
  state: string;
  stateCode?: string;
  postalCode?: string;
  country: string;
}

export interface UserCompany {
  name: string;
  department?: string;
  title?: string;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  email: string;
  phone: string;
  image: string;
  address: UserAddress;
  company: UserCompany;
}

export interface UsersListResponse {
  users: User[];
  total: number;
  skip: number;
  limit: number;
}

export interface UserDetailsResponse extends User {}
