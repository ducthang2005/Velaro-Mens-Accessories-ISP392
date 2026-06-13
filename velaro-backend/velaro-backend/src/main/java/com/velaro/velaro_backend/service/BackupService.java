package com.velaro.velaro_backend.service;

import com.velaro.velaro_backend.dto.response.BackupFileResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.File;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BackupService {

    @Value("${pg_bin_path}")
    private String pgBinPath;

    @Value("${spring.datasource.username}")
    private String dbUser;

    @Value("${spring.datasource.password}")
    private String dbPassword;

    private final SecurityLogService securityLogService;
    private final String backupDirPath = "backups";

    public List<BackupFileResponse> getBackups() {
        File dir = new File(backupDirPath);
        if (!dir.exists()) {
            dir.mkdirs();
        }
        File[] files = dir.listFiles((d, name) -> name.endsWith(".sql"));
        if (files == null) return List.of();

        return Arrays.stream(files).map(file -> {
            BackupFileResponse response = new BackupFileResponse();
            response.setFileName(file.getName());
            response.setSize(file.length());
            response.setCreatedAt(LocalDateTime.ofInstant(
                    java.time.Instant.ofEpochMilli(file.lastModified()), ZoneId.systemDefault()));
            return response;
        }).sorted((f1, f2) -> f2.getCreatedAt().compareTo(f1.getCreatedAt())).collect(Collectors.toList());
    }

    public void createBackup(String adminEmail) {
        File dir = new File(backupDirPath);
        if (!dir.exists()) {
            dir.mkdirs();
        }

        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd_HHmmss"));
        String fileName = "backup_" + timestamp + ".sql";
        String filePath = Paths.get(backupDirPath, fileName).toAbsolutePath().toString();

        try {
            ProcessBuilder pb = new ProcessBuilder(
                    pgBinPath + "pg_dump.exe",
                    "-U", dbUser,
                    "-d", "velaro_db",
                    "-f", filePath
            );
            pb.environment().put("PGPASSWORD", dbPassword);
            pb.redirectErrorStream(true);
            Process process = pb.start();
            int exitCode = process.waitFor();

            if (exitCode != 0) {
                throw new RuntimeException("Lỗi khi tạo sao lưu. Mã lỗi: " + exitCode);
            }
            securityLogService.logAction(adminEmail, "BACKUP_CREATE", "Tạo bản sao lưu: " + fileName);
        } catch (Exception e) {
            throw new RuntimeException("Không thể thực hiện sao lưu: " + e.getMessage());
        }
    }

    public void restoreBackup(String fileName, String adminEmail) {
        String filePath = Paths.get(backupDirPath, fileName).toAbsolutePath().toString();
        File file = new File(filePath);
        if (!file.exists()) {
            throw new RuntimeException("Không tìm thấy file sao lưu");
        }

        try {
            ProcessBuilder pb = new ProcessBuilder(
                    pgBinPath + "psql.exe",
                    "-U", dbUser,
                    "-d", "velaro_db",
                    "-f", filePath
            );
            pb.environment().put("PGPASSWORD", dbPassword);
            pb.redirectErrorStream(true);
            Process process = pb.start();
            int exitCode = process.waitFor();

            if (exitCode != 0) {
                throw new RuntimeException("Lỗi khi khôi phục. Mã lỗi: " + exitCode);
            }
            securityLogService.logAction(adminEmail, "BACKUP_RESTORE", "Khôi phục dữ liệu từ bản sao lưu: " + fileName);
        } catch (Exception e) {
            throw new RuntimeException("Không thể thực hiện khôi phục: " + e.getMessage());
        }
    }

    public void deleteBackup(String fileName, String adminEmail) {
        String filePath = Paths.get(backupDirPath, fileName).toAbsolutePath().toString();
        File file = new File(filePath);
        if (file.exists() && file.delete()) {
            securityLogService.logAction(adminEmail, "BACKUP_DELETE", "Xóa bản sao lưu: " + fileName);
        } else {
            throw new RuntimeException("Không thể xóa tệp sao lưu");
        }
    }
}
