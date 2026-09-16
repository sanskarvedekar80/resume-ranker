package com.resumeranker.service;

import com.resumeranker.entity.Notification;
import com.resumeranker.repository.NotificationRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(
            NotificationRepository notificationRepository
    ) {
        this.notificationRepository = notificationRepository;
    }

    public Notification createNotification(
            String title,
            String message,
            String type
    ) {
        Notification notification =
                new Notification(title, message, type);

        return notificationRepository.save(notification);
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository
                .findAllByOrderByCreatedAtDesc();
    }

    public Notification markAsRead(Long notificationId) {
        Notification notification =
                notificationRepository
                        .findById(notificationId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Notification not found"
                                )
                        );

        notification.setRead(true);

        return notificationRepository.save(notification);
    }

    public void markAllAsRead() {
        List<Notification> notifications =
                notificationRepository.findAll();

        for (Notification notification : notifications) {
            notification.setRead(true);
        }

        notificationRepository.saveAll(notifications);
    }
}