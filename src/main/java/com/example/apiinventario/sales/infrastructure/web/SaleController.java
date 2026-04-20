package com.example.apiinventario.sales.infrastructure.web;

import com.example.apiinventario.audit.application.AuditLogService;
import com.example.apiinventario.sales.domain.model.Sale;
import com.example.apiinventario.sales.domain.port.in.CreateSaleUseCase;
import com.example.apiinventario.sales.domain.port.in.GetSaleUseCase;
import com.example.apiinventario.sales.infrastructure.web.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sales")
public class SaleController {

    private final CreateSaleUseCase createSaleUseCase;
    private final GetSaleUseCase getSaleUseCase;
    private final AuditLogService auditLogService;

    public SaleController(CreateSaleUseCase createSaleUseCase,
                          GetSaleUseCase getSaleUseCase,
                          AuditLogService auditLogService) {
        this.createSaleUseCase = createSaleUseCase;
        this.getSaleUseCase = getSaleUseCase;
        this.auditLogService = auditLogService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SaleResponse create(@Valid @RequestBody CreateSaleRequest request, Authentication authentication) {
        Sale sale = createSaleUseCase.create(
                request.customerName(),
                request.createdByUserId(),
                request.lines().stream().map(line -> new CreateSaleUseCase.SaleLineCommand(line.productId(), line.quantity())).toList()
        );
        auditLogService.log(authentication, "CREAR", "VENTA", sale.id(), "Venta a " + sale.customerName());
        return toResponse(sale);
    }

    @GetMapping
    public List<SaleResponse> getAll() {
        return getSaleUseCase.getAll().stream().map(this::toResponse).toList();
    }

    private SaleResponse toResponse(Sale sale) {
        List<SaleItemResponse> items = sale.items().stream()
                .map(item -> new SaleItemResponse(item.id(), item.productId(), item.quantity(), item.unitPrice(), item.subtotal()))
                .toList();
        return new SaleResponse(sale.id(), sale.customerName(), sale.total(), sale.createdByUserId(), sale.saleDate(), items);
    }
}
