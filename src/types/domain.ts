export type DriverStatus = 'online' | 'offline' | 'busy';

export type OrderType = 'buy_for_me' | 'send_package';

export type OrderStatus = 'pending' | 'accepted' | 'picked_up' | 'delivered' | 'cancelled';

export interface Driver {
  driver_id: string;
  name: string;
  phone: string;
  status: DriverStatus;
  avatar_url: string | null;
  wallet_balance: number;
  rating: number;
  current_lat: number;
  current_lng: number;
}

export interface PackageStop {
  id: string;
  lat: number;
  lng: number;
  label: string;
  merchant_name: string | null;
  items_description: string | null;
  contact_phone: string | null;
}

export interface Order {
  order_id: string;
  order_type: OrderType;
  status: OrderStatus;
  /** One or more pickup points, visited in order, before the single delivery below. */
  packages: PackageStop[];
  delivery_lat: number;
  delivery_lng: number;
  delivery_label: string;
  delivery_fee: number;
  otp_code: string | null;
  created_at: string;
  customer_name: string;
  /** Recipient's phone — required so the driver can always reach them once the order is accepted. */
  customer_phone: string;
  driver_id: string | null;
}

export interface WalletTransaction {
  id: string;
  order_id: string | null;
  label: string;
  amount: number;
  created_at: string;
}
