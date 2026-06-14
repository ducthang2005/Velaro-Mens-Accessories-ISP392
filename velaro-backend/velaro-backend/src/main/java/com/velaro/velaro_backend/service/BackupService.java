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
import software.amazon.awssdk.services.s3.model.S3Object;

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
    private final R2StorageService r2StorageService;
    private final String backupDirPath = "backups";

    public List<BackupFileResponse> getBackups() {
        List<S3Object> objects = r2StorageService.listFiles("backups/");
        return objects.stream().map(obj -> {
            BackupFileResponse response = new BackupFileResponse();
            String[] parts = obj.key().split("/");
            response.setFileName(parts[parts.length - 1]);
            response.setSize(obj.size());
            response.setCreatedAt(LocalDateTime.ofInstant(obj.lastModified(), ZoneId.systemDefault()));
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
            
            File backupFile = new File(filePath);
            r2StorageService.uploadFile(backupFile, "backups/" + fileName);
            backupFile.delete();
            
            securityLogService.logAction(adminEmail, "BACKUP_CREATE", "Tạo bản sao lưu: " + fileName);
        } catch (Exception e) {
            throw new RuntimeException("Không thể thực hiện sao lưu: " + e.getMessage());
        }
    }

    public void restoreBackup(String fileName, String adminEmail) {
        File dir = new File(backupDirPath);
        if (!dir.exists()) {
            dir.mkdirs();
        }
        String filePath = Paths.get(backupDirPath, fileName).toAbsolutePath().toString();
        File file = new File(filePath);
        
        try {
            r2StorageService.downloadFile("backups/" + fileName, Paths.get(filePath));
        } catch (Exception e) {
            throw new RuntimeException("Không tải được file sao lưu từ Cloudflare: " + e.getMessage());
        }

        if (!file.exists()) {
            throw new RuntimeException("Không tìm thấy file sao lưu trên máy sau khi tải");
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
        } finally {
            if (file.exists()) {
                file.delete();
            }
        }
    }

    public void deleteBackup(String fileName, String adminEmail) {
        try {
            r2StorageService.deleteFile("backups/" + fileName);
            securityLogService.logAction(adminEmail, "BACKUP_DELETE", "Xóa bản sao lưu: " + fileName);
        } catch (Exception e) {
            throw new RuntimeException("Không thể xóa tệp sao lưu: " + e.getMessage());
        }
    }
}
