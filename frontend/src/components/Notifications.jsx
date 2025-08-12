import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = async () => {
        try {
            const response = await axios.get('/api/notifications');
            setNotifications(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des notifications:', error);
        }
    };

    const markAsRead = async (id) => {
        try {
            await axios.put(`/api/notifications/${id}/read`);
            fetchNotifications();
        } catch (error) {
            console.error('Erreur lors du marquage de la notification:', error);
        }
    };

    const deleteNotification = async (id) => {
        try {
            await axios.delete(`/api/notifications/${id}`);
            setNotifications(notifications.filter(notif => notif.id !== id));
        } catch (error) {
            console.error('Erreur lors de la suppression de la notification:', error);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    return (
        <div className="notifications-container">
            <h2>Notifications</h2>
            <div className="notifications-list">
                {notifications.map((notification) => (
                    <div 
                        key={notification.id} 
                        className={`notification-item ${notification.is_read ? 'read' : 'unread'}`}
                    >
                        <div className="notification-content">
                            <h4>{notification.title}</h4>
                            <p>{notification.message}</p>
                            <small>Par: {notification.user_name}</small>
                        </div>
                        <div className="notification-actions">
                            {!notification.is_read && (
                                <button onClick={() => markAsRead(notification.id)}>
                                    Marquer comme lu
                                </button>
                            )}
                            <button onClick={() => deleteNotification(notification.id)}>
                                Supprimer
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Notifications; 