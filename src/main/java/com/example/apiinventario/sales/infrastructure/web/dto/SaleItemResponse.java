package com.example.apiinventario.sales.infrastructure.web.dto;

import java.math.BigDecimal;

public record SaleItemResponse(
        Long id,
        Long productId,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
) {
}
