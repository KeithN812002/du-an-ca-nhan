package com.fpt.bom.shop.dto.my;

import com.fpt.bom.shop.dto.store.StoreCourseDetailResponse;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CourseLearnResponse {

    private StoreCourseDetailResponse course;

    private List<UUID> completedLessonIds;

    private int progressPercent;
}
