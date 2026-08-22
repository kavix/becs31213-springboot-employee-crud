package com.kodegas.employeecrud.dto;

import com.kodegas.employeecrud.model.Employee;

public record EmployeeResponse(
        Long id,
        String firstName,
        String lastName,
        String email
) {

    public static EmployeeResponse from(Employee employee) {
        return new EmployeeResponse(
                employee.getId(),
                employee.getFirstName(),
                employee.getLastName(),
                employee.getEmail()
        );
    }
}
