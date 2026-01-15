import { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';

const useHufSocket = (conversationId) => {
    const [socket, setSocket] = useState(null);
    const [status, setStatus] = useState('disconnected');
    const [lastEvent, setLastEvent] = useState(null);

    useEffect(() => {
        const baseUrl = import.meta.env.DEV ? '' : import.meta.env.VITE_HUF_BASE_URL;

        // This function authenticates via REST to establish a session cookie (sid)
        // which the socket then uses for connection.
        const connectSocket = async () => {
            setStatus('connecting');

            try {
                // 1. Authenticate to get Session Cookie (sid)
                console.log('🔐 Authenticating to establish session...');
                const authResponse = await fetch('/api/method/frappe.auth.get_logged_user', {
                    headers: {
                        'Authorization': `token ${import.meta.env.VITE_HUF_API_KEY}:${import.meta.env.VITE_HUF_API_SECRET}`
                    }
                });

                if (!authResponse.ok) {
                    throw new Error('Authentication failed');
                }
                console.log('✅ Session established.');

                // 2. Connect Socket (cookie is auto-sent by browser)
                const socketUrl = import.meta.env.DEV ? '' : `${import.meta.env.VITE_HUF_BASE_URL}`;
                const socketInstance = io(socketUrl, {
                    withCredentials: true,
                    transports: ['polling', 'websocket'], // Try both
                    path: '/socket.io/',
                    reconnection: true,
                });

                socketInstance.on('connect', () => {
                    console.log('✅ Socket Connected:', socketInstance.id);
                    setStatus('connected');
                });

                socketInstance.on('connect_error', (err) => {
                    console.warn('❌ Socket Connection Error:', err.message);
                    setStatus('error');
                });

                socketInstance.on('disconnect', () => {
                    console.log('⚠️ Socket Disconnected');
                    setStatus('disconnected');
                });

                setSocket(socketInstance);

            } catch (error) {
                console.error("Socket auth/setup failed:", error);
                setStatus('error');
            }
        };

        connectSocket();

        return () => {
            if (socket) {
                console.log('🛑 Disconnecting socket...');
                socket.disconnect();
            }
        };
    }, []); // Run once on mount

    // Handle Conversation Subscription
    useEffect(() => {
        if (!socket || !conversationId) return;

        const eventName = `conversation:${conversationId}`;
        console.log(`👂 Listening for events on: ${eventName}`);

        const handleEvent = (data) => {
            console.log('📩 Real-time Event Received:', data);
            setLastEvent(data);
        };

        socket.on(eventName, handleEvent);

        return () => {
            socket.off(eventName, handleEvent);
        };
    }, [socket, conversationId]);

    return { status, lastEvent };
};

export default useHufSocket;
