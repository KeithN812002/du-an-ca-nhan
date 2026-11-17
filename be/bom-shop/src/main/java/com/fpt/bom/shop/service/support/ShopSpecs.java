package com.fpt.bom.shop.service.support;

import com.fpt.core.persistence.spec.JpaStringSpecifications;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/** Small specification helpers shared by the shop search services. */
@NoArgsConstructor(access = AccessLevel.PRIVATE)
public final class ShopSpecs {

    /** Case-insensitive "contains" on any of the given fields; null (no restriction) when the keyword is blank. */
    public static <T> Specification<T> keyword(String keyword, String... fields) {
        if (!StringUtils.hasText(keyword)) {
            return null;
        }
        Specification<T> spec = null;
        for (String field : fields) {
            Specification<T> like = JpaStringSpecifications.like(field, keyword);
            spec = spec == null ? like : spec.or(like);
        }
        return spec;
    }
}
