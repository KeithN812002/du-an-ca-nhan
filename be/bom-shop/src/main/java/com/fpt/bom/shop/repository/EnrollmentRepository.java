package com.fpt.bom.shop.repository;

import com.fpt.bom.shop.entity.Enrollment;
import com.fpt.bom.shop.enums.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, UUID>, JpaSpecificationExecutor<Enrollment> {

    Optional<Enrollment> findByCourseIdAndUsername(UUID courseId, String username);

    Optional<Enrollment> findByCourseIdAndUsernameAndStatus(UUID courseId, String username, EnrollmentStatus status);

    boolean existsByCourseIdAndUsernameAndStatus(UUID courseId, String username, EnrollmentStatus status);

    List<Enrollment> findByUsernameAndCourseIdInAndStatus(String username, Collection<UUID> courseIds,
            EnrollmentStatus status);

    List<Enrollment> findByUsernameAndStatusOrderByEnrolledAtDesc(String username, EnrollmentStatus status);

    List<Enrollment> findByOrderIdAndStatus(UUID orderId, EnrollmentStatus status);

    interface CourseCountView {
        UUID getCourseId();

        Long getEnrollmentCount();
    }

    @Query("""
            select e.courseId as courseId, count(e) as enrollmentCount
            from Enrollment e
            where e.courseId in :courseIds and e.status = com.fpt.bom.shop.enums.EnrollmentStatus.ACTIVE
            group by e.courseId
            """)
    List<CourseCountView> countActiveByCourseIds(@Param("courseIds") Collection<UUID> courseIds);
}
