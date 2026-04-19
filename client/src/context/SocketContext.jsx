// src/context/SocketContext.jsx
// Socket.IO client context for real-time multiplayer features.

import { createContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Only initialize socket if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
      return;
    }

    // Create socket instance (don't connect yet)
    const newSocket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
      auth: { token },
      autoConnect: false, // Manual control
    });

    // Handle connection
    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setConnected(false);
    });

    // Handle auth errors
    newSocket.on('connect_error', (err) => {
      console.error('Socket auth error:', err.message);
      if (err.message === 'AUTH_MISSING' || err.message === 'AUTH_INVALID') {
        // Token is invalid, clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    });

    // Now connect
    newSocket.connect();
    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};