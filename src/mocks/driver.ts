import { Driver } from '@/types/domain';

export const DEMO_DRIVER_ID = 'd7a2f6b1-0b7a-4e3a-9c2a-1f9b7a2c4e10';

export const mockDriver: Driver = {
  driver_id: DEMO_DRIVER_ID,
  name: 'Youssef Amrani',
  phone: '+212 6 12 34 56 78',
  status: 'offline',
  avatar_url: null,
  wallet_balance: 342.5,
  rating: 4.8,
  current_lat: 33.5789,
  current_lng: -7.6034,
};
