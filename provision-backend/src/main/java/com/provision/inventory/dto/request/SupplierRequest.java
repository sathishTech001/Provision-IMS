package com.provision.inventory.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SupplierRequest {
    @NotBlank
    private String supplierName;
    private String contactPerson;
    private String phone;
    private String email;
    private String address;
}
