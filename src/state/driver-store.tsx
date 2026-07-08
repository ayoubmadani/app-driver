import { createContext, ReactNode, useContext, useMemo, useReducer } from 'react';

import { mockDriver } from '@/mocks/driver';
import { mockOrders } from '@/mocks/orders';
import { Driver, DriverStatus, Order, WalletTransaction } from '@/types/domain';

interface State {
  driver: Driver;
  isOnline: boolean;
  orders: Order[];
  transactions: WalletTransaction[];
}

type Action =
  | { type: 'TOGGLE_ONLINE' }
  | { type: 'ACCEPT_ORDER'; orderId: string }
  | { type: 'MARK_PICKED_UP'; orderId: string }
  | { type: 'COMPLETE_ORDER'; orderId: string }
  | { type: 'CANCEL_ORDER'; orderId: string };

function deriveStatus(isOnline: boolean, orders: Order[], driverId: string): DriverStatus {
  const hasActiveOrder = orders.some(
    (order) =>
      order.driver_id === driverId && (order.status === 'accepted' || order.status === 'picked_up'),
  );
  if (hasActiveOrder) return 'busy';
  return isOnline ? 'online' : 'offline';
}

function initialTransactions(): WalletTransaction[] {
  return mockOrders
    .filter((order) => order.status === 'delivered' && order.driver_id === mockDriver.driver_id)
    .map((order) => ({
      id: `txn-${order.order_id}`,
      order_id: order.order_id,
      label: `Livraison — ${order.delivery_label}`,
      amount: order.delivery_fee,
      created_at: order.created_at,
    }));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'TOGGLE_ONLINE': {
      const isOnline = !state.isOnline;
      return {
        ...state,
        isOnline,
        driver: { ...state.driver, status: deriveStatus(isOnline, state.orders, state.driver.driver_id) },
      };
    }
    case 'ACCEPT_ORDER': {
      const orders = state.orders.map((order) =>
        order.order_id === action.orderId && order.status === 'pending' && order.driver_id === null
          ? { ...order, status: 'accepted' as const, driver_id: state.driver.driver_id }
          : order,
      );
      return {
        ...state,
        orders,
        driver: { ...state.driver, status: deriveStatus(state.isOnline, orders, state.driver.driver_id) },
      };
    }
    case 'MARK_PICKED_UP': {
      const orders = state.orders.map((order) =>
        order.order_id === action.orderId &&
        order.status === 'accepted' &&
        order.driver_id === state.driver.driver_id
          ? { ...order, status: 'picked_up' as const }
          : order,
      );
      return { ...state, orders };
    }
    case 'COMPLETE_ORDER': {
      const target = state.orders.find(
        (order) =>
          order.order_id === action.orderId &&
          order.status === 'picked_up' &&
          order.driver_id === state.driver.driver_id,
      );
      if (!target) return state;

      const orders = state.orders.map((order) =>
        order.order_id === action.orderId
          ? { ...order, status: 'delivered' as const, otp_code: null }
          : order,
      );
      const transaction: WalletTransaction = {
        id: `txn-${target.order_id}`,
        order_id: target.order_id,
        label: `Livraison — ${target.delivery_label}`,
        amount: target.delivery_fee,
        created_at: new Date().toISOString(),
      };
      const driver = {
        ...state.driver,
        wallet_balance: state.driver.wallet_balance + target.delivery_fee,
        status: deriveStatus(state.isOnline, orders, state.driver.driver_id),
      };
      return { ...state, orders, driver, transactions: [transaction, ...state.transactions] };
    }
    case 'CANCEL_ORDER': {
      const orders = state.orders.map((order) =>
        order.order_id === action.orderId &&
        order.driver_id === state.driver.driver_id &&
        (order.status === 'accepted' || order.status === 'picked_up')
          ? { ...order, status: 'pending' as const, driver_id: null, otp_code: null }
          : order,
      );
      return {
        ...state,
        orders,
        driver: { ...state.driver, status: deriveStatus(state.isOnline, orders, state.driver.driver_id) },
      };
    }
    default:
      return state;
  }
}

function initialState(): State {
  const isOnline = false;
  const orders = mockOrders;
  return {
    isOnline,
    orders,
    transactions: initialTransactions(),
    driver: { ...mockDriver, status: deriveStatus(isOnline, orders, mockDriver.driver_id) },
  };
}

interface DriverStoreValue {
  driver: Driver;
  isOnline: boolean;
  orders: Order[];
  transactions: WalletTransaction[];
  toggleOnline: () => void;
  /** Returns false (without changing state) when the driver already has an active delivery, or the order is no longer pending. */
  acceptOrder: (orderId: string) => boolean;
  markPickedUp: (orderId: string) => void;
  /** Returns false (without changing state) when the OTP doesn't match the order. */
  completeOrder: (orderId: string, otp: string) => boolean;
  cancelOrder: (orderId: string) => void;
}

const DriverStoreContext = createContext<DriverStoreValue | null>(null);

export function DriverProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  const value = useMemo<DriverStoreValue>(
    () => ({
      driver: state.driver,
      isOnline: state.isOnline,
      orders: state.orders,
      transactions: state.transactions,
      toggleOnline: () => dispatch({ type: 'TOGGLE_ONLINE' }),
      acceptOrder: (orderId) => {
        const hasActiveOrder = state.orders.some(
          (o) => o.driver_id === state.driver.driver_id && (o.status === 'accepted' || o.status === 'picked_up'),
        );
        const order = state.orders.find((o) => o.order_id === orderId);
        if (hasActiveOrder || !order || order.status !== 'pending' || order.driver_id !== null) return false;
        dispatch({ type: 'ACCEPT_ORDER', orderId });
        return true;
      },
      markPickedUp: (orderId) => dispatch({ type: 'MARK_PICKED_UP', orderId }),
      completeOrder: (orderId, otp) => {
        const order = state.orders.find((o) => o.order_id === orderId);
        if (!order || order.otp_code !== otp) return false;
        dispatch({ type: 'COMPLETE_ORDER', orderId });
        return true;
      },
      cancelOrder: (orderId) => dispatch({ type: 'CANCEL_ORDER', orderId }),
    }),
    [state],
  );

  return <DriverStoreContext.Provider value={value}>{children}</DriverStoreContext.Provider>;
}

export function useDriverStore(): DriverStoreValue {
  const ctx = useContext(DriverStoreContext);
  if (!ctx) throw new Error('useDriverStore must be used within a DriverProvider');
  return ctx;
}
