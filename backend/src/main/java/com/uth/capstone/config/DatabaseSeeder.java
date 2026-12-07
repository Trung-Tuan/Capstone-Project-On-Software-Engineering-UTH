package com.uth.capstone.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Bộ nạp dữ liệu mẫu tự động (Idempotent Database Seeder).
 * Chỉ chèn bổ sung các bản ghi chưa tồn tại từ {@code classpath:db/seed_data.sql},
 * giữ nguyên 100% dữ liệu hiện có trong CSDL.
 * Có thể tắt qua biến môi trường {@code APP_SEED_ENABLED=false}.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "app.seed", name = "enabled", havingValue = "true", matchIfMissing = true)
public class DatabaseSeeder implements ApplicationRunner {

    private static final List<String> TABLES = List.of(
            "Category",
            "Location",
            "User",
            "ItemPost",
            "ItemImage",
            "ClaimRequest"
    );

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;
    private final ConfigurableApplicationContext applicationContext;

    @Value("${app.seed.exit-after-run:false}")
    private boolean exitAfterRun;

    @Override
    public void run(ApplicationArguments args) {
        log.info("=== [DatabaseSeeder] Bắt đầu kiểm tra & bổ sung dữ liệu mẫu UTH CLFS ===");

        Map<String, Long> beforeCounts = snapshotCounts();

        ClassPathResource seedScript = new ClassPathResource("db/seed_data.sql");
        ResourceDatabasePopulator populator = new ResourceDatabasePopulator();
        populator.setSqlScriptEncoding(StandardCharsets.UTF_8.name());
        populator.setContinueOnError(false);
        populator.addScript(seedScript);
        populator.execute(dataSource);

        Map<String, Long> afterCounts = snapshotCounts();

        for (String table : TABLES) {
            long before = beforeCounts.getOrDefault(table, 0L);
            long after = afterCounts.getOrDefault(table, 0L);
            long added = after - before;
            log.info("  -> Bảng {}: trước = {}, thêm mới = +{}, hiện tại = {}",
                    String.format("%-13s", table), before, added, after);
        }

        log.info("=== [DatabaseSeeder] Hoàn tất đồng bộ dữ liệu mẫu an toàn ===");

        if (exitAfterRun) {
            log.info("=== [DatabaseSeeder] APP_SEED_EXIT_AFTER_RUN=true -> Đóng ứng dụng sau khi seed ===");
            int exitCode = SpringApplication.exit(applicationContext, () -> 0);
            System.exit(exitCode);
        }
    }

    private Map<String, Long> snapshotCounts() {
        Map<String, Long> counts = new LinkedHashMap<>();
        for (String table : TABLES) {
            Long count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM `" + table + "`", Long.class);
            counts.put(table, count != null ? count : 0L);
        }
        return counts;
    }
}
