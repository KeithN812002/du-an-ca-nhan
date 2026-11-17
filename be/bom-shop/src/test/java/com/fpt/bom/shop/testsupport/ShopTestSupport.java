package com.fpt.bom.shop.testsupport;

import com.fpt.core.common.config.ModelMapperConfig;
import com.fpt.core.common.exception.BaseException;
import org.junit.jupiter.api.function.Executable;
import org.modelmapper.ModelMapper;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertThrows;

/** Shared helpers for bom-shop unit tests. */
public final class ShopTestSupport {

    private ShopTestSupport() {
    }

    /** Same ModelMapper configuration as the application bean. */
    public static ModelMapper modelMapper() {
        return new ModelMapperConfig().modelMapper();
    }

    /** Asserts that {@code action} fails with a {@link BaseException} carrying the given message key. */
    public static BaseException assertErrorCode(String code, Executable action) {
        BaseException error = assertThrows(BaseException.class, action);
        assertThat(error.getCode()).isEqualTo(code);
        return error;
    }

    /** Puts {@code username} in the security context so {@code SecurityUtils.getCurrentUsername()} returns it. */
    public static void loginAs(String username) {
        SecurityContextHolder.getContext()
                .setAuthentication(new UsernamePasswordAuthenticationToken(username, null));
    }

    public static void logout() {
        SecurityContextHolder.clearContext();
    }
}
