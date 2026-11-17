package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.LessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LessonProgressRepository extends JpaRepository<LessonProgress, UUID> {

    List<LessonProgress> findByEnrollmentId(UUID enrollmentId);

    Optional<LessonProgress> findByEnrollmentIdAndLessonId(UUID enrollmentId, UUID lessonId);

    long countByEnrollmentId(UUID enrollmentId);

    interface EnrollmentCountView {
        UUID getEnrollmentId();

        Long getCompletedCount();
    }

    @Query("""
            select p.enrollmentId as enrollmentId, count(p) as completedCount
            from LessonProgress p
            where p.enrollmentId in :enrollmentIds
            group by p.enrollmentId
            """)
    List<EnrollmentCountView> countByEnrollmentIds(@Param("enrollmentIds") Collection<UUID> enrollmentIds);
}
