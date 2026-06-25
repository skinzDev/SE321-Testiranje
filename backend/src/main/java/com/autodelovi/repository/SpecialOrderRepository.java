package com.autodelovi.repository;

import com.autodelovi.model.SpecialOrder;
import com.autodelovi.model.SpecialOrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SpecialOrderRepository extends JpaRepository<SpecialOrder, Long> {
    List<SpecialOrder> findByStatus(SpecialOrderStatus status);
    List<SpecialOrder> findByUserId(Long userId);
}
