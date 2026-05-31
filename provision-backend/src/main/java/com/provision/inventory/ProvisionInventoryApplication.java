package com.provision.inventory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class ProvisionInventoryApplication {
    public static void main(String[] args) {
        SpringApplication.run(ProvisionInventoryApplication.class, args);
    }
}
