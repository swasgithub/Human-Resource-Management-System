package com.EMS.ems_backend.service;

import com.EMS.ems_backend.entity.UserAccount;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;


@Service
@ConditionalOnProperty(name = "app.email.enabled", havingValue = "true")
public class EmailNotificationService {

    private final JavaMailSender mailSender;
    private final String from;

    public EmailNotificationService(JavaMailSender mailSender,
                                    @Value("${app.email.from}") String from) {
        this.mailSender = mailSender;
        this.from = from;
    }

    /** Sends the same message shown in the in-app notification centre. */
    public void send(UserAccount recipient, String title, String message) {
        SimpleMailMessage email = new SimpleMailMessage();
        email.setFrom(from);
        email.setTo(recipient.getEmail());
        email.setSubject("EMS: " + title);
        email.setText(message + "\n\nYou can view this notification in the EMS portal.");
        mailSender.send(email);
    }
}
