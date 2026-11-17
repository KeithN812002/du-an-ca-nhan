package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.CourseLesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Repository
public interface CourseLessonRepository extends JpaRepository<CourseLesson, UUID> {

    List<CourseLesson> findByCourseIdOrderBySortOrderAsc(UUID courseId);

    long countByCourseId(UUID courseId);

    interface CourseStatsView {
        UUID getCourseId();

        Long getLessonCount();

        Long getTotalMinutes();
    }

    @Query("""
            select l.courseId as courseId, count(l) as lessonCount, coalesce(sum(l.durationMinutes), 0L) as totalMinutes
            from CourseLesson l
            where l.courseId in :courseIds
            group by l.courseId
            """)
    List<CourseStatsView> findStatsByCourseIds(@Param("courseIds") Collection<UUID> courseIds);
}
