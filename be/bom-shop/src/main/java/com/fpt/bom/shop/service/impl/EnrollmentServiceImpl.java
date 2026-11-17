package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.enrollment.EnrollmentFilterRequest;
import com.fpt.bom.shop.dto.enrollment.EnrollmentResponse;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.entity.Enrollment;
import com.fpt.bom.shop.entity.ShopOrder;
import com.fpt.bom.shop.enums.EnrollmentStatus;
import com.fpt.bom.shop.repository.CourseRepository;
import com.fpt.bom.shop.repository.EnrollmentRepository;
import com.fpt.bom.shop.repository.LessonProgressRepository;
import com.fpt.bom.shop.repository.ShopOrderRepository;
import com.fpt.bom.shop.service.EnrollmentService;
import com.fpt.bom.shop.service.support.CourseAssembler;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.common.util.TextUtils;
import com.fpt.core.persistence.spec.SpecificationBuilder;
import com.fpt.core.persistence.util.PageableUtils;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.eq;
import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;

@Slf4j
@Service
@RequiredArgsConstructor
public class EnrollmentServiceImpl implements EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final CourseRepository courseRepository;
    private final ShopOrderRepository orderRepository;
    private final LessonProgressRepository progressRepository;
    private final CourseAssembler courseAssembler;

    @Override
    @Transactional(readOnly = true)
    public PageResult<EnrollmentResponse> search(EnrollmentFilterRequest filter) {
        Pageable pageable = PageableUtils.pageable(filter);
        Page<Enrollment> page = enrollmentRepository.findAll(buildSearchSpec(filter), Objects.requireNonNull(pageable));
        List<Enrollment> enrollments = page.getContent();

        Set<UUID> courseIds = enrollments.stream().map(Enrollment::getCourseId).collect(Collectors.toSet());
        Map<UUID, String> courseTitles = courseIds.isEmpty() ? Map.of()
                : courseRepository.findAllById(courseIds).stream()
                        .collect(Collectors.toMap(Course::getId, Course::getTitle));
        Map<UUID, CourseAssembler.CourseStats> stats = courseAssembler.stats(courseIds);

        Set<UUID> orderIds = enrollments.stream().map(Enrollment::getOrderId).filter(Objects::nonNull)
                .collect(Collectors.toSet());
        Map<UUID, String> orderCodes = orderIds.isEmpty() ? Map.of()
                : orderRepository.findAllById(orderIds).stream()
                        .collect(Collectors.toMap(ShopOrder::getId, ShopOrder::getCode));

        List<UUID> enrollmentIds = enrollments.stream().map(Enrollment::getId).toList();
        Map<UUID, Long> completed = enrollmentIds.isEmpty() ? Map.of()
                : progressRepository.countByEnrollmentIds(enrollmentIds).stream()
                        .collect(Collectors.toMap(LessonProgressRepository.EnrollmentCountView::getEnrollmentId,
                                LessonProgressRepository.EnrollmentCountView::getCompletedCount, (a, b) -> a));

        return PageableUtils.toPageResult(page, enrollment -> new EnrollmentResponse(
                enrollment.getId(),
                enrollment.getCourseId(),
                courseTitles.get(enrollment.getCourseId()),
                enrollment.getUsername(),
                enrollment.getOrderId() == null ? null : orderCodes.get(enrollment.getOrderId()),
                enrollment.getStatus(),
                enrollment.getEnrolledAt(),
                CourseAssembler.percent(completed.getOrDefault(enrollment.getId(), 0L),
                        stats.getOrDefault(enrollment.getCourseId(), CourseAssembler.CourseStats.EMPTY)
                                .lessonCount())));
    }

    @Override
    @Transactional
    public void grant(UUID courseId, String username, UUID orderId) {
        Enrollment enrollment = enrollmentRepository.findByCourseIdAndUsername(courseId, username).orElse(null);
        if (enrollment == null) {
            enrollment = new Enrollment();
            enrollment.setCourseId(courseId);
            enrollment.setUsername(username);
        } else if (enrollment.getStatus() == EnrollmentStatus.ACTIVE) {
            return;
        }
        enrollment.setOrderId(orderId);
        enrollment.setStatus(EnrollmentStatus.ACTIVE);
        enrollment.setEnrolledAt(LocalDateTime.now());
        enrollmentRepository.save(enrollment);
        log.info("Granted enrollment: courseId={}, username={}, orderId={}", courseId, username, orderId);
    }

    @Override
    @Transactional
    public void revokeByOrder(UUID orderId) {
        List<Enrollment> active = enrollmentRepository.findByOrderIdAndStatus(orderId, EnrollmentStatus.ACTIVE);
        active.forEach(enrollment -> enrollment.setStatus(EnrollmentStatus.REVOKED));
        enrollmentRepository.saveAll(active);
        if (!active.isEmpty()) {
            log.info("Revoked {} enrollment(s) of order {}", active.size(), orderId);
        }
    }

    private Specification<Enrollment> buildSearchSpec(EnrollmentFilterRequest filter) {
        SpecificationBuilder<Enrollment> builder = new SpecificationBuilder<>();
        builder.and(keywordSpec(filter.getKeyword()));
        builder.and(eq("courseId", filter.getCourseId()));
        builder.and(in("status", filter.getStatus()));
        return builder.build();
    }

    /** Matches the username or the title of the enrolled course. */
    private Specification<Enrollment> keywordSpec(String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return null;
        }
        String pattern = "%" + TextUtils.escapeSqlLike(keyword.trim().toLowerCase()) + "%";
        return (root, query, cb) -> {
            Subquery<UUID> courses = query.subquery(UUID.class);
            Root<Course> course = courses.from(Course.class);
            courses.select(course.get("id")).where(cb.like(cb.lower(course.get("title")), pattern, '\\'));
            return cb.or(cb.like(cb.lower(root.get("username")), pattern, '\\'), root.get("courseId").in(courses));
        };
    }
}
