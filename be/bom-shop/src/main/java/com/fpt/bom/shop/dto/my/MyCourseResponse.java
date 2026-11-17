package com.fpt.bom.shop.dto.my;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class MyCourseResponse {

    private UUID courseId;

    private String title;

    private String slug;

    private String thumbnailUrl;

    private String instructorName;

    private long lessonCount;

    private long completedCount;

    private int progressPercent;

    private LocalDateTime enrolledAt;
}
