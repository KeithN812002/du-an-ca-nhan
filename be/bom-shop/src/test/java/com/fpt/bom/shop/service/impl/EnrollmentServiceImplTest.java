package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.entity.Enrollment;
import com.fpt.bom.shop.enums.EnrollmentStatus;
import com.fpt.bom.shop.repository.CourseRepository;
import com.fpt.bom.shop.repository.EnrollmentRepository;
import com.fpt.bom.shop.repository.LessonProgressRepository;
import com.fpt.bom.shop.repository.ShopOrderRepository;
import com.fpt.bom.shop.service.support.CourseAssembler;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EnrollmentServiceImplTest {

    private static final UUID COURSE_ID = UUID.randomUUID();
    private static final UUID ORDER_ID = UUID.randomUUID();

    @Mock
    private EnrollmentRepository enrollmentRepository;
    @Mock
    private CourseRepository courseRepository;
    @Mock
    private ShopOrderRepository orderRepository;
    @Mock
    private LessonProgressRepository progressRepository;
    @Mock
    private CourseAssembler courseAssembler;

    @InjectMocks
    private EnrollmentServiceImpl service;

    @Test
    void grantCreatesActiveEnrollment() {
        when(enrollmentRepository.findByCourseIdAndUsername(COURSE_ID, "u1")).thenReturn(Optional.empty());

        service.grant(COURSE_ID, "u1", ORDER_ID);

        ArgumentCaptor<Enrollment> saved = ArgumentCaptor.forClass(Enrollment.class);
        verify(enrollmentRepository).save(saved.capture());
        assertThat(saved.getValue().getStatus()).isEqualTo(EnrollmentStatus.ACTIVE);
        assertThat(saved.getValue().getOrderId()).isEqualTo(ORDER_ID);
        assertThat(saved.getValue().getEnrolledAt()).isNotNull();
    }

    @Test
    void grantKeepsExistingActiveEnrollment() {
        when(enrollmentRepository.findByCourseIdAndUsername(COURSE_ID, "u1"))
                .thenReturn(Optional.of(enrollment(EnrollmentStatus.ACTIVE)));

        service.grant(COURSE_ID, "u1", ORDER_ID);

        verify(enrollmentRepository, never()).save(any());
    }

    @Test
    void grantReactivatesRevokedEnrollment() {
        Enrollment revoked = enrollment(EnrollmentStatus.REVOKED);
        when(enrollmentRepository.findByCourseIdAndUsername(COURSE_ID, "u1")).thenReturn(Optional.of(revoked));

        service.grant(COURSE_ID, "u1", ORDER_ID);

        assertThat(revoked.getStatus()).isEqualTo(EnrollmentStatus.ACTIVE);
        verify(enrollmentRepository).save(revoked);
    }

    @Test
    void revokeByOrderRevokesActiveEnrollments() {
        Enrollment active = enrollment(EnrollmentStatus.ACTIVE);
        when(enrollmentRepository.findByOrderIdAndStatus(ORDER_ID, EnrollmentStatus.ACTIVE)).thenReturn(List.of(active));

        service.revokeByOrder(ORDER_ID);

        assertThat(active.getStatus()).isEqualTo(EnrollmentStatus.REVOKED);
        verify(enrollmentRepository).saveAll(List.of(active));
    }

    private static Enrollment enrollment(EnrollmentStatus status) {
        Enrollment enrollment = new Enrollment();
        enrollment.setId(UUID.randomUUID());
        enrollment.setCourseId(COURSE_ID);
        enrollment.setUsername("u1");
        enrollment.setStatus(status);
        return enrollment;
    }
}
