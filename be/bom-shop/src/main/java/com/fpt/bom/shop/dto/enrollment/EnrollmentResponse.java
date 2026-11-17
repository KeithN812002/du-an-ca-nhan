package com.fpt.bom.shop.dto.enrollment;

import com.fpt.bom.shop.enums.EnrollmentStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class EnrollmentResponse {

    private UUID id;

    private UUID courseId;

    private String courseTitle;

    private String username;

    private String orderCode;

    private EnrollmentStatus status;

    private LocalDateTime enrolledAt;

    private int progressPercent;
}
