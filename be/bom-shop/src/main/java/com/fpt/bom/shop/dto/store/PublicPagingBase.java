package com.fpt.bom.shop.dto.store;

import com.fpt.core.common.dto.PagingBase;

/** Paging for anonymous storefront searches: default page size 24, hard cap 100. */
public abstract class PublicPagingBase extends PagingBase {

    private static final int DEFAULT_PUBLIC_PAGE_SIZE = 24;
    private static final int MAX_PUBLIC_PAGE_SIZE = 100;

    private boolean pageSizeProvided;

    @Override
    public void setPageSize(Integer pageSize) {
        super.setPageSize(pageSize);
        this.pageSizeProvided = pageSize != null && pageSize >= 1;
    }

    @Override
    public Integer getPageSize() {
        return pageSizeProvided ? Math.min(super.getPageSize(), MAX_PUBLIC_PAGE_SIZE) : DEFAULT_PUBLIC_PAGE_SIZE;
    }
}
