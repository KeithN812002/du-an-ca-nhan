package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.CourseSection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CourseSectionRepository extends JpaRepository<CourseSection, UUID> {

    List<CourseSection> findByCourseIdOrderBySortOrderAsc(UUID courseId);
}
