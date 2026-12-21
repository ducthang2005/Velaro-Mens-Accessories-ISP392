package com.velaro.velaro_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "SystemSetting")
public class SystemSetting {

    @Id
    @Column(name = "settingKey", nullable = false, length = 100)
    private String settingKey;

    @Column(name = "settingValue", nullable = false, columnDefinition = "text")
    private String settingValue;

    @Column(name = "updatedBy", length = 255)
    private String updatedBy;

    @Column(name = "updatedAt", nullable = false)
    private LocalDateTime updatedAt;
}
