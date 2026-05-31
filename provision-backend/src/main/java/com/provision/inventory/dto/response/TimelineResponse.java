package com.provision.inventory.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TimelineResponse {
    private Long id;
    private String eventType;
    private String description;
    private String createdByName;
    private LocalDateTime createdAt;
}
