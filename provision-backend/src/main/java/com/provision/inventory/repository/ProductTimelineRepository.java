package com.provision.inventory.repository;

import com.provision.inventory.entity.ProductTimeline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductTimelineRepository extends JpaRepository<ProductTimeline, Long> {
    List<ProductTimeline> findByProductIdOrderByCreatedAtDesc(Long productId);
}
