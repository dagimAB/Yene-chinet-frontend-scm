import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { CONFIG } from '../utils/config';
import { useAuthStore } from '../store/authStore';
import { adminApi } from '../services/adminApi';
import { mergeFleetSnapshot, type FleetDriverPosition } from '../lib/liveFleet';

export type DriverLocationEvent = FleetDriverPosition;

export interface TripStatusChangeEvent {
  tripId: string;
  oldStatus: string;
  newStatus: string;
  updatedAt: string;
}

export interface MatchingRunEvent {
  freightRequestId: string;
  totalCandidates: number;
  selectedDriverId?: string | null;
  status?: string;
  timestamp?: string;
}

export interface LiveEventItem {
  id: string;
  type: 'driver_location' | 'trip_status' | 'matching_run';
  title: string;
  description: string;
  timestamp: string;
  data: any;
}

interface WebSocketContextValue {
  socket: Socket | null;
  isConnected: boolean;
  liveDrivers: Record<string, DriverLocationEvent>;
  recentEvents: LiveEventItem[];
  clearEvents: () => void;
}

const WebSocketContext = createContext<WebSocketContextValue>({
  socket: null,
  isConnected: false,
  liveDrivers: {},
  recentEvents: [],
  clearEvents: () => {},
});

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, accessToken } = useAuthStore();
  const [isConnected, setIsConnected] = useState(false);
  const [liveDrivers, setLiveDrivers] = useState<Record<string, DriverLocationEvent>>({});
  const [recentEvents, setRecentEvents] = useState<LiveEventItem[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
      }
      return;
    }

    // Connect to /admin-ws namespace
    const wsUrl = CONFIG.WS_BASE_URL.endsWith('/admin-ws')
      ? CONFIG.WS_BASE_URL
      : `${CONFIG.WS_BASE_URL.replace(/\/+$/, '')}/admin-ws`;

    const socket = io(wsUrl, {
      auth: {
        token: accessToken,
      },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to Admin WebSocket stream at', wsUrl);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from Admin WebSocket');
    });

    socket.on('connect_error', (err) => {
      console.warn('Admin WebSocket connection notice:', err.message);
      setIsConnected(false);
    });

    // Listen to driver locations (support both 'fleet:driver_location' and 'fleet_update')
    const handleDriverLocation = (data: any) => {
      const driverId = data?.driverId || data?.driverUserId;
      if (driverId && data?.lat !== undefined && data?.lng !== undefined) {
        setLiveDrivers((prev) => ({
          ...prev,
          [driverId]: {
            driverId,
            lat: Number(data.lat),
            lng: Number(data.lng),
            isOnline: data.isOnline !== undefined ? Boolean(data.isOnline) : true,
            activeTripId: data.activeTripId || null,
            updatedAt: data.updatedAt || new Date().toISOString(),
          },
        }));
      }
    };

    socket.on('fleet:driver_location', handleDriverLocation);
    socket.on('fleet_update', handleDriverLocation);

    // Listen to trip status changes
    socket.on('trip:status_change', (data: TripStatusChangeEvent) => {
      if (data && data.tripId) {
        const newEvent: LiveEventItem = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          type: 'trip_status',
          title: `Trip ${data.tripId.slice(0, 8)} Status Changed`,
          description: `Status changed from ${data.oldStatus} to ${data.newStatus}`,
          timestamp: data.updatedAt || new Date().toISOString(),
          data,
        };
        setRecentEvents((prev) => [newEvent, ...prev.slice(0, 49)]);
      }
    });

    // Listen to matching engine events
    socket.on('matching:run_event', (data: MatchingRunEvent) => {
      if (data) {
        const newEvent: LiveEventItem = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          type: 'matching_run',
          title: `Matching Run for Request ${data.freightRequestId?.slice(0, 8)}`,
          description: `${data.totalCandidates} driver candidates evaluated${
            data.selectedDriverId ? ` • Driver selected: ${data.selectedDriverId.slice(0, 8)}` : ''
          }`,
          timestamp: data.timestamp || new Date().toISOString(),
          data,
        };
        setRecentEvents((prev) => [newEvent, ...prev.slice(0, 49)]);
      }
    });

    // Seed the map from a one-shot snapshot so the fleet is visible before the
    // first `fleet_update` lands — idle drivers only broadcast every 60s, so
    // without this the Overview sits on an empty map for up to a minute.
    // mergeFleetSnapshot keeps any socket position that already arrived.
    let cancelled = false;
    adminApi
      .getLiveFleet()
      .then((res) => {
        if (cancelled) return;
        setLiveDrivers((prev) => mergeFleetSnapshot(prev, res.data));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.warn(
          'Admin live fleet snapshot failed:',
          err instanceof Error ? err.message : String(err),
        );
      });

    return () => {
      cancelled = true;
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [isAuthenticated, accessToken]);

  const clearEvents = () => setRecentEvents([]);

  return (
    <WebSocketContext.Provider
      value={{
        socket: socketRef.current,
        isConnected,
        liveDrivers,
        recentEvents,
        clearEvents,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
};

export const useAdminWebSocket = () => useContext(WebSocketContext);
