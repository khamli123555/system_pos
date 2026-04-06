import React, { useEffect, useContext } from 'react';
import toast from 'react-hot-toast';
import socket from '../config/socket';
import { AuthContext } from '../contexts/AuthContext';
import Notifier from '../utils/soundNotifier';

const GlobalNotifications = () => {
    const { user } = useContext(AuthContext);

    useEffect(() => {
        if (!user) return;

        const handleOrderUpdate = (order) => {
            const role = user.role;
            const notifiedKey = 'global_notified_orders';
            const notified = JSON.parse(sessionStorage.getItem(notifiedKey) || '[]');
            const uniqueKey = `${order.id}_${order.status}`;

            if (notified.includes(uniqueKey)) return;

            // Play the appropriate sound for this role
            Notifier.globalAlert(order.status, role);

            // Show Toast based on the situation
            let message = '';
            let icon = '';
            let style = {};

            switch (order.status) {
                case 'SENT_TO_KITCHEN':
                    if (role === 'kitchen' || role === 'admin') {
                        message = `NOUVELLE COMMANDE #${order.id} !`;
                        icon = '🔥';
                        style = { background: '#f97316', color: '#fff', fontSize: '1.2rem', fontWeight: 'bold', padding: '16px' };
                    }
                    break;
                case 'PREPARING':
                    if (role === 'waiter' || role === 'admin') {
                        message = `Commande #${order.id} est en préparation.`;
                        icon = '👨‍🍳';
                        style = { border: '1px solid #f97316', color: '#f97316' };
                    }
                    break;
                case 'READY':
                    if (role === 'waiter' || role === 'admin') {
                        message = `COMMANDE #${order.id} PRÊTE !`;
                        icon = '🔔';
                        style = { background: '#10B981', color: '#fff', fontWeight: 'bold' };
                    }
                    break;
                case 'SERVED':
                    if (role === 'admin') {
                        message = `Commande #${order.id} servie.`;
                        icon = '✅';
                    }
                    break;
                case 'READY_FOR_PAYMENT':
                    if (role === 'cashier' || role === 'admin') {
                        message = `PAIEMENT DEMANDÉ - Commande #${order.id}`;
                        icon = '💰';
                        style = { background: '#6366F1', color: '#fff', fontWeight: 'bold' }; // Indigo
                    }
                    break;
            }

            if (message) {
                toast(message, { icon, style, duration: 6000 });
                notified.push(uniqueKey);
                sessionStorage.setItem(notifiedKey, JSON.stringify(notified));
            }
        };

        socket.on('new_order', handleOrderUpdate);
        socket.on('order_updated', handleOrderUpdate);

        return () => {
            socket.off('new_order', handleOrderUpdate);
            socket.off('order_updated', handleOrderUpdate);
        };
    }, [user]);

    return null; // This component just runs logic, it doesn't render anything
};

export default GlobalNotifications;
