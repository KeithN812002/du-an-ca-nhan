package com.fpt.bom.shop.service;

import com.fpt.bom.shop.dto.my.CourseLearnResponse;
import com.fpt.bom.shop.dto.my.EnrollmentStatusResponse;
import com.fpt.bom.shop.dto.my.LessonCompleteRequest;
import com.fpt.bom.shop.dto.my.MyCourseResponse;
import com.fpt.bom.shop.dto.my.ProgressResponse;

import java.util.List;
import java.util.UUID;

/** Customer learning area; the learner is always the authenticated username. */
public interface MyCourseService {

    List<MyCourseResponse> list();

    CourseLearnResponse learn(UUID courseId);

    ProgressResponse completeLesson(LessonCompleteRequest request);

    void enrollFree(UUID courseId);

    EnrollmentStatusResponse status(UUID courseId);
}
