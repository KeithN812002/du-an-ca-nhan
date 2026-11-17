package com.fpt.bom.shop.dto.order;

import com.fpt.bom.shop.enums.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CheckoutRequest {

    @NotBlank(message = "{shop.checkout.receiverName.notBlank}")
    @Size(max = 200, message = "{shop.checkout.receiverName.size}")
    private String receiverName;

    @NotBlank(message = "{shop.checkout.phone.notBlank}")
    @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "{shop.checkout.phone.pattern}")
    private String phone;

    @NotBlank(message = "{shop.checkout.email.notBlank}")
    @Email(message = "{shop.checkout.email.invalid}")
    @Size(max = 200, message = "{shop.checkout.email.size}")
    private String email;

    @Size(max = 500, message = "{shop.checkout.address.size}")
    private String shippingAddress;

    @Size(max = 1000, message = "{shop.checkout.note.size}")
    private String note;

    @NotNull(message = "{shop.checkout.paymentMethod.notNull}")
    private PaymentMethod paymentMethod;

    @NotNull(message = "{shop.order.items.size}")
    @Size(min = 1, max = 50, message = "{shop.order.items.size}")
    @Valid
    private List<CheckoutItemRequest> items;
}
