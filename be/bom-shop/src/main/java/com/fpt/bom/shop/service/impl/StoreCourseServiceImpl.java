package com.fpt.bom.shop.service.impl;

import com.fpt.bom.shop.dto.store.PublicCourseFilterRequest;
import com.fpt.bom.shop.dto.store.StoreCourseDetailResponse;
import com.fpt.bom.shop.dto.store.StoreCourseResponse;
import com.fpt.bom.shop.entity.Course;
import com.fpt.bom.shop.enums.PublishStatus;
import com.fpt.bom.shop.repository.CourseRepository;
import com.fpt.bom.shop.service.StoreCourseService;
import com.fpt.bom.shop.service.support.CourseAssembler;
import com.fpt.bom.shop.service.support.ShopSpecs;
import com.fpt.core.common.dto.PageResult;
import com.fpt.core.common.exception.BaseException;
import com.fpt.core.persistence.spec.SpecificationBuilder;
import com.fpt.core.persistence.util.PageableUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.fpt.core.persistence.spec.JpaFieldSpecifications.eq;
import static com.fpt.core.persistence.spec.JpaFieldSpecifications.in;

@Service
@RequiredArgsConstructor
public class StoreCourseServiceImpl implements StoreCourseService {

    private final CourseRepository courseRepository;
    private final CourseAssembler courseAssembler;

    @Override
    @Transactional(readOnly = true)
    public PageResult<StoreCourseResponse> search(PublicCourseFilterRequest filter) {
        SpecificationBuilder<Course> builder = new SpecificationBuilder<>();
        builder.and(eq("status", PublishStatus.PUBLISHED));
        builder.and(ShopSpecs.keyword(filter.getKeyword(), "title", "summary"));
        builder.and(in("level", filter.getLevel()));
        builder.and(priceSpec(filter.getFree()));
        if (Boolean.TRUE.equals(filter.getFeatured())) {
            builder.and(eq("isFeatured", Boolean.TRUE));
        }

        Pageable pageable = PageableUtils.pageable(filter);
        Page<Course> page = courseRepository.findAll(builder.build(), Objects.requireNonNull(pageable));
        Map<UUID, StoreCourseResponse> byId = courseAssembler.toStoreCourses(page.getContent()).stream()
                .collect(Collectors.toMap(StoreCourseResponse::getId, Function.identity()));
        return PageableUtils.toPageResult(page, course -> byId.get(course.getId()));
    }

    @Override
    @Transactional(readOnly = true)
    public StoreCourseDetailResponse view(String idOrSlug) {
        Course course = findByIdOrSlug(idOrSlug)
                .filter(found -> found.getStatus() == PublishStatus.PUBLISHED)
                .orElseThrow(() -> new BaseException("APP_DATA404"));
        return courseAssembler.toStoreDetail(course, false);
    }

    private Optional<Course> findByIdOrSlug(String idOrSlug) {
        if (!StringUtils.hasText(idOrSlug)) {
            return Optional.empty();
        }
        try {
            return courseRepository.findById(UUID.fromString(idOrSlug.trim()));
        } catch (IllegalArgumentException notAnId) {
            return courseRepository.findBySlug(idOrSlug.trim().toLowerCase());
        }
    }

    /** free=true keeps price 0, free=false keeps paid courses, null applies no restriction. */
    private Specification<Course> priceSpec(Boolean free) {
        if (free == null) {
            return null;
        }
        return (root, query, cb) -> free
                ? cb.equal(root.<BigDecimal>get("price"), BigDecimal.ZERO)
                : cb.greaterThan(root.<BigDecimal>get("price"), BigDecimal.ZERO);
    }
}
