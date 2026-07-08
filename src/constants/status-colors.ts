import { DriverStatus, OrderStatus } from '@/types/domain';

interface StatusColor {
  light: string;
  dark: string;
}

export const orderStatusColors: Record<OrderStatus, StatusColor> = {
  pending: { light: '#fab219', dark: '#fab219' },
  accepted: { light: '#2a78d6', dark: '#3987e5' },
  picked_up: { light: '#4a3aa7', dark: '#9085e9' },
  delivered: { light: '#0ca30c', dark: '#0ca30c' },
  cancelled: { light: '#d03b3b', dark: '#d03b3b' },
};

export const driverStatusColors: Record<DriverStatus, StatusColor> = {
  online: { light: '#0ca30c', dark: '#0ca30c' },
  busy: { light: '#fab219', dark: '#fab219' },
  offline: { light: '#898781', dark: '#898781' },
};
