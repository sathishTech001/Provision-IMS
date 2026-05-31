package com.provision.inventory.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        try {
            java.nio.file.Path path = Paths.get(uploadDir).toAbsolutePath();
            if (!java.nio.file.Files.exists(path)) {
                java.nio.file.Files.createDirectories(path);
            }
            String uploadPath = path.toUri().toString();
            if (!uploadPath.endsWith("/")) {
                uploadPath += "/";
            }
            System.out.println("====================================================================");
            System.out.println("Registering resource handler for /uploads/** at: " + uploadPath);
            System.out.println("====================================================================");
            registry.addResourceHandler("/uploads/**")
                    .addResourceLocations(uploadPath);
        } catch (Exception e) {
            System.err.println("Failed to configure upload directory: " + e.getMessage());
        }
    }
}
