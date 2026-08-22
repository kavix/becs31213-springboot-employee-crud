package com.kodegas.employeecrud.service;

import com.kodegas.employeecrud.dto.EmployeeRequest;
import com.kodegas.employeecrud.dto.EmployeeResponse;

import java.util.List;

public interface EmployeeService {

    EmployeeResponse create(EmployeeRequest request);

    List<EmployeeResponse> findAll();

    EmployeeResponse findById(Long id);

    EmployeeResponse update(Long id, EmployeeRequest request);

    void delete(Long id);
}
